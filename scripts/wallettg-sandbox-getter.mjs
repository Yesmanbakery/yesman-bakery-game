import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { resolveWalletTgPublicKey } from "../supabase/functions/_shared/ton-wallet-tg-resolver.js";

const installRoot = process.env.TON_SANDBOX_INSTALL_ROOT;
const contractRoot = process.env.WALLET_TG_CONTRACT_DIR ?? "wallet-tg-contract";
assert.ok(installRoot, "TON_SANDBOX_INSTALL_ROOT is required");

const require = createRequire(pathToFileURL(join(installRoot, "probe.cjs")));
const { Blockchain, createShardAccount } = require("@ton/sandbox");
const { beginCell, Cell, contractAddress, Dictionary, TupleReader } = require("@ton/core");

async function readSingleCell(path) {
  const cells = Cell.fromBoc(await readFile(path));
  assert.equal(cells.length, 1, `Expected one root cell in ${path}`);
  return cells[0];
}

const walletCode = await readSingleCell(
  join(contractRoot, "contracts/revisions-boc/WalletTg-rev00.boc"),
);
const trampolineCode = await readSingleCell(
  join(contractRoot, "contracts/WalletTrampoline.boc"),
);

// This is the official trampoline hash from the pinned upstream source.
assert.equal(
  trampolineCode.hash().toString("hex"),
  "9149ae51c1e4689710cebf7830297b16acfbadb363a920a537893e7ffeeca768",
);

const publicKey = Buffer.from("ab".repeat(32), "hex");
const data = beginCell()
  .storeUint(0, 8) // WalletTg storage revision
  .storeUint(0, 32) // seqno
  .storeUint(0x7fff7ffd, 32) // official testnet subwallet id used by upstream tests
  .storeBuffer(publicKey)
  .endCell();

const address = contractAddress(0, { code: trampolineCode, data });
const blockchain = await Blockchain.create();

// Preserve the emulator's standard config and add WalletTg bytecode at config[-123],
// exactly where the official trampoline looks for it.
const config = blockchain.config.beginParse().loadDictDirect(
  Dictionary.Keys.Int(32),
  Dictionary.Values.Cell(),
);
config.set(-123, walletCode);
blockchain.setConfig(beginCell().storeDictDirect(config).endCell());

await blockchain.setShardAccount(
  address,
  createShardAccount({
    address,
    code: trampolineCode,
    data,
    balance: 1_000_000_000n,
  }),
);

const snapshotId = "sandbox-emulated-state-1";
const resolved = await resolveWalletTgPublicKey({
  address: address.toRawString(),
  expectedTrampolineCodeHash: trampolineCode.hash().toString("hex"),
  readAccountState: async ({ address: requestedAddress }) => ({
    address: requestedAddress,
    status: "active",
    codeHash: trampolineCode.hash().toString("hex"),
    snapshotId,
  }),
  runGetPublicKey: async ({ address: requestedAddress, snapshotId: requestedSnapshot }) => {
    assert.equal(requestedAddress, address.toRawString());
    assert.equal(requestedSnapshot, snapshotId);
    const getterResult = await blockchain.runGetMethod(address, "get_public_key", []);
    const reader = new TupleReader(getterResult.stack);
    return {
      snapshotId,
      exitCode: getterResult.exitCode,
      publicKeyHex: reader.readBigNumber().toString(16).padStart(64, "0"),
    };
  },
});

assert.ok(resolved, "WalletTg resolver adapter rejected the synthetic active account");
assert.deepEqual(Buffer.from(resolved.publicKey), publicKey);
assert.equal(resolved.snapshotId, snapshotId);

console.log("WalletTg Sandbox getter and resolver-adapter smoke test passed.");
console.log(`Trampoline: ${trampolineCode.hash().toString("hex")}`);
console.log(`Derived account: ${address.toRawString()}`);
console.log("Getter: get_public_key returned the exact synthetic active-account key.");
console.log("Adapter: accepted only the matching active account, code hash, and snapshot.");
console.log("Scope: local emulator only; no RPC, network account, wallet connection, or on-chain transaction.");
