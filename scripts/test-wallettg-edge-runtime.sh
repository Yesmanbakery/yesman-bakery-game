#!/usr/bin/env bash
set -euo pipefail
probe="supabase/functions/wallettg-runtime-probe"
log="${TMPDIR:-/tmp}/wallettg-edge-runtime.log"
pid=""
cleanup(){ if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi; rm -rf "$probe"; }
trap cleanup EXIT
[[ ! -e "$probe" ]] || { echo "Probe path already exists; refusing to overwrite" >&2; exit 1; }
mkdir -p "$probe"
cat > "$probe/index.ts" <<'EOF'
import { buildTonProofSigningDigest, verifyTonProofSignature } from "../_shared/ton-proof-crypto.js";
import { resolveWalletTgPublicKey } from "../_shared/ton-wallet-tg-resolver.js";
import { beginCell } from "@ton/ton";
import { createTonCenterV2TestnetClient } from "../_shared/toncenter-v2-testnet.js";

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const address = "0:" + "ab".repeat(32);
    const snapshotId = "edge-runtime-probe-snapshot";
    const key = Uint8Array.from({ length: 32 }, (_, i) => i + 1);
    const resolved = await resolveWalletTgPublicKey({
      address, expectedTrampolineCodeHash: "cd".repeat(32),
      readAccountState: async () => ({ address, status: "active", codeHash: "cd".repeat(32), snapshotId }),
      runGetPublicKey: async () => ({
        snapshotId, exitCode: 0,
        publicKeyHex: Array.from(key, b => b.toString(16).padStart(2, "0")).join(""),
      }),
    });
    if (!resolved || resolved.publicKey.length !== 32) throw new Error("Resolver positive fixture failed");
    const rejected = await resolveWalletTgPublicKey({
      address, expectedTrampolineCodeHash: "cd".repeat(32),
      readAccountState: async () => ({ address, status: "active", codeHash: "cd".repeat(32), snapshotId }),
      runGetPublicKey: async () => ({ snapshotId: "wrong-snapshot", exitCode: 0, publicKeyHex: "ef".repeat(32) }),
    });

    if (rejected !== null) throw new Error("Resolver accepted inconsistent snapshots");

    // Exercise the real TON Center adapter in Supabase Edge Runtime with
    // synthetic provider responses. The injected fetch prevents network access.
    const codeCell = beginCell().storeUint(0xabc, 12).endCell();
    const blockId = {
      workchain: 0,
      shard: "-9223372036854775808",
      seqno: 765,
      root_hash: "ab".repeat(32),
      file_hash: "cd".repeat(32),
    };
    const providerResponses = [
      { last: { seqno: 1234 } },
      {
        state: "active",
        code: codeCell.toBoc().toString("base64"),
        block_id: blockId,
      },
      {
        exit_code: 0,
        stack: [["num", "0x" + "ef".repeat(32)]],
        block_id: blockId,
      },
    ];
    const providerCalls = [];
    let providerClock = 0;
    const tonCenter = createTonCenterV2TestnetClient({
      apiKey: "synthetic-edge-runtime-key",
      nowImpl: () => providerClock,
      sleepImpl: async (ms) => { providerClock += ms; },
      fetchImpl: async (url, options) => {
        providerCalls.push({ url, options });
        const result = providerResponses.shift();
        if (!result) throw new Error("Unexpected synthetic TON Center request");
        return new Response(JSON.stringify({ ok: true, result }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      },
    });
    const accountState = await tonCenter.readAccountState({ address });
    const expectedCodeHash = codeCell.hash().toString("hex");
    if (accountState.status !== "active" || accountState.codeHash !== expectedCodeHash) {
      throw new Error("TON Center adapter failed to parse account state in Edge Runtime");
    }
    const currentKey = await tonCenter.runGetPublicKey({
      address,
      snapshotId: accountState.snapshotId,
    });
    if (currentKey.publicKeyHex !== "ef".repeat(32)) {
      throw new Error("TON Center adapter failed to parse getter key in Edge Runtime");
    }
    if (providerCalls.length !== 3
      || !providerCalls[0].url.endsWith("/getMasterchainInfo")
      || !providerCalls[1].url.endsWith("/getAddressInformation")
      || !providerCalls[2].url.endsWith("/runGetMethod")) {
      throw new Error("TON Center adapter issued unexpected provider requests");
    }
    if (JSON.parse(providerCalls[1].options.body).seqno !== 1234
      || JSON.parse(providerCalls[2].options.body).seqno !== 1234) {
      throw new Error("TON Center adapter did not pin both reads to one masterchain snapshot");
    }
    if (providerCalls.some((call) => call.options.headers["X-API-Key"] !== "synthetic-edge-runtime-key")) {
      throw new Error("TON Center adapter did not send the API key through the header");
    }
    let mainnetRejected = false;
    try {
      createTonCenterV2TestnetClient({ network: "mainnet" });
    } catch {
      mainnetRejected = true;
    }
    if (!mainnetRejected) throw new Error("TON Center testnet adapter accepted mainnet configuration");

    const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
    const publicKey = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
    const domain = "edge-runtime.yesmanbakery.local";
    const proof = {
      timestamp: Math.floor(Date.now() / 1000),
      domain: { value: domain, lengthBytes: new TextEncoder().encode(domain).length },
      payload: "local-edge-runtime-proof-challenge",
      signature: "",
    };
    const digest = await buildTonProofSigningDigest({ address, proof });
    const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", pair.privateKey, digest));
    proof.signature = btoa(String.fromCharCode(...signature));
    const valid = await verifyTonProofSignature({
      address, network: "-3", proof, expectedDomain: domain, expectedNetwork: "-3",
      expectedPayload: proof.payload, trustedPublicKey: publicKey,
    });
    if (!valid) throw new Error("Ed25519 TON Proof fixture failed in Edge Runtime");
    const wrongDomain = await verifyTonProofSignature({
      address, network: "-3", proof, expectedDomain: "wrong.yesmanbakery.local",
      expectedNetwork: "-3", expectedPayload: proof.payload, trustedPublicKey: publicKey,
    });
    if (wrongDomain) throw new Error("TON Proof accepted mismatched domain");
    return Response.json({ ok: true, checks: 11, scope: "local Supabase Edge Runtime; synthetic fixtures only; no network access" });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
});
EOF
cat > "$probe/deno.json" <<'EOF'
{ "nodeModulesDir": "auto", "imports": { "@ton/ton": "npm:@ton/ton@16.3.0" }, "compilerOptions": { "strict": true } }
EOF
supabase functions serve wallettg-runtime-probe --no-verify-jwt > "$log" 2>&1 &
pid=$!
ready=0
for _ in $(seq 1 45); do
  status=$(curl --silent --output /dev/null --write-out "%{http_code}" http://127.0.0.1:54321/functions/v1/wallettg-runtime-probe || true)
  if [[ "$status" == "405" ]]; then ready=1; break; fi
  if ! kill -0 "$pid" 2>/dev/null; then cat "$log"; exit 1; fi
  sleep 2
done
if [[ "$ready" != "1" ]]; then cat "$log"; echo "Edge Runtime did not become ready" >&2; exit 1; fi
out="${TMPDIR:-/tmp}/wallettg-edge-runtime-response.json"
code=$(curl --silent --show-error --output "$out" --write-out "%{http_code}" -X POST http://127.0.0.1:54321/functions/v1/wallettg-runtime-probe -H "Content-Type: application/json" -d '{}')
cat "$out"; echo
[[ "$code" == "200" ]] || { cat "$log"; echo "Edge Runtime probe returned HTTP $code" >&2; exit 1; }
node -e 'const r=require(process.argv[1]); if(r.ok!==true || r.checks!==11) process.exit(1); console.log("Edge Runtime probe passed:",r.checks,"checks")' "$out"
