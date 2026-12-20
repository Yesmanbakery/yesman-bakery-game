import test from "node:test";
import assert from "node:assert/strict";
import {
  buildTonProofSigningDigest,
  verifyTonProofSignature,
} from "./ton-proof-crypto.js";

const nowSeconds = 1_800_000_000;
const address = `0:${"12".repeat(32)}`;
const network = "-3";
const expectedDomain = "game.example";
const expectedPayload = "ab".repeat(32);

function toBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function signedFixture(overrides = {}) {
  const keyPair = await crypto.subtle.generateKey(
    { name: "Ed25519" },
    true,
    ["sign", "verify"],
  );
  const trustedPublicKey = new Uint8Array(
    await crypto.subtle.exportKey("raw", keyPair.publicKey),
  );
  const proof = {
    timestamp: nowSeconds,
    domain: {
      lengthBytes: new TextEncoder().encode(expectedDomain).length,
      value: expectedDomain,
    },
    payload: expectedPayload,
    signature: "",
  };
  const input = { address, network, proof, ...overrides };
  const digest = await buildTonProofSigningDigest({ address, proof });
  proof.signature = toBase64(new Uint8Array(
    await crypto.subtle.sign("Ed25519", keyPair.privateKey, digest),
  ));
  return { input, trustedPublicKey };
}

test("accepts a valid TON proof signature with server-bound challenge and network", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input,
    expectedDomain,
    expectedNetwork: network,
    expectedPayload,
    trustedPublicKey,
    nowSeconds,
  }), true);
});

test("accepts the protocol timestamp as a decimal string", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  input.proof.timestamp = String(input.proof.timestamp);
  const digest = await buildTonProofSigningDigest({ address, proof: input.proof });
  // The protocol timestamp is normalized to the same integer before message reconstruction.
  assert.ok(digest instanceof Uint8Array);
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network, expectedPayload,
    trustedPublicKey, nowSeconds,
  }), true);
});

test("rejects a modified signature", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  const bytes = Uint8Array.from(atob(input.proof.signature), (c) => c.charCodeAt(0));
  bytes[0] ^= 1;
  input.proof.signature = toBase64(bytes);
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network, expectedPayload,
    trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects a challenge payload that does not match server state", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network,
    expectedPayload: "ff".repeat(32), trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects a network different from the challenge network", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, network: "-239", expectedDomain, expectedNetwork: network,
    expectedPayload, trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects a domain different from the configured dApp domain", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain: "other.example", expectedNetwork: network,
    expectedPayload, trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects expired proof timestamps", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network, expectedPayload,
    trustedPublicKey, nowSeconds: nowSeconds + 601,
  }), false);
});

test("rejects timestamps too far in the future", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  input.proof.timestamp = nowSeconds + 31;
  const digest = await buildTonProofSigningDigest({ address, proof: input.proof });
  const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
  const publicKey = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  input.proof.signature = toBase64(new Uint8Array(
    await crypto.subtle.sign("Ed25519", pair.privateKey, digest),
  ));
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network, expectedPayload,
    trustedPublicKey: publicKey, nowSeconds,
  }), false);
});

test("rejects a domain byte length mismatch", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  input.proof.domain.lengthBytes += 1;
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network, expectedPayload,
    trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects malformed raw wallet addresses", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, address: "not-a-ton-address", expectedDomain,
    expectedNetwork: network, expectedPayload, trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects malformed domain labels", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain: "-bad.example", expectedNetwork: network,
    expectedPayload, trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects native-wallet style domains without a dot", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain: "tonkeeper", expectedNetwork: network,
    expectedPayload, trustedPublicKey, nowSeconds,
  }), false);
});

test("rejects missing or malformed trusted public keys", async () => {
  const { input } = await signedFixture();
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network, expectedPayload,
    trustedPublicKey: new Uint8Array(31), nowSeconds,
  }), false);
});

test("rejects malformed signature encoding", async () => {
  const { input, trustedPublicKey } = await signedFixture();
  input.proof.signature = "not base64!";
  assert.equal(await verifyTonProofSignature({
    ...input, expectedDomain, expectedNetwork: network, expectedPayload,
    trustedPublicKey, nowSeconds,
  }), false);
});


test("verifies an independently published TON Connect proof vector", async () => {
  // Public interoperability fixture: https://github.com/nessshon/ton-connect/blob/main/examples/check_ton_proof.py
  // Its timestamp is historical; use a clock just after signing to test cryptography, not freshness policy.
  const input = {
    address: "0:83ae019a23a8162beaa5cb0ebdc56668b2eac6c6ba51808812915b206a152dc5",
    network: "-239",
    proof: {
      timestamp: 1754535788,
      domain: { lengthBytes: 10, value: "github.com" },
      signature: "d8GGkzgRbyPCiAt4a2EN+xiNK6fLHo/ptQdDT3YQcUD4cg3TUnE2Airf37y+xRkEP/aiQq38ytS4Ho4ZDHM5CQ==",
      payload: "f85774c9762007d20000000068941ae3",
    },
  };
  const trustedPublicKey = Uint8Array.from([121,196,70,89,125,191,129,185,152,126,144,89,222,149,220,85,123,205,158,44,67,26,109,177,103,119,104,120,61,11,153,247]);
  assert.equal(await verifyTonProofSignature({
    ...input,
    expectedDomain: "github.com",
    expectedNetwork: "-239",
    expectedPayload: "f85774c9762007d20000000068941ae3",
    trustedPublicKey,
    nowSeconds: 1754535789,
  }), true);
});
