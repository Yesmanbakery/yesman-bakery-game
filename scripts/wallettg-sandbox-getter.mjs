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
const {
  beginCell,
  Cell,
  contractAddress,
  Dictionary,
  external,
  TupleReader,
} = require("@ton/core");
const { keyPairFromSeed, sign } = require("@ton/crypto");

async function readSingleCell(path) {
  const cells = Cell.fromBoc(await readFile(path));
  assert.equal(cells.length, 1, `Expected one root cell in ${path}`);
  return cells[0];
}

function readGetterKey(getterResult) {
  assert.equal(getterResult.exitCode, 0, "WalletTg getter must succeed");
  const reader = new TupleReader(getterResult.stack);
  return Buffer.from(
    reader.readBigNumber().toString(16).padStart(64, "0"),
    "hex",
  );
}

function makeExternalEnvelope(request, secretKey) {
  const signature = sign(request.hash(), secretKey);
  return beginCell()
    .storeBuffer(Buffer.from(signature))
    .storeSlice(request.beginParse())
    .endCell();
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

const oldKey = keyPairFromSeed(Buffer.from("11".repeat(32), "hex"));
const newKey = keyPairFromSeed(Buffer.from("22".repeat(32), "hex"));
const oldPublicKey = Buffer.from(oldKey.publicKey);
const newPublicKey = Buffer.from(newKey.publicKey);
const subwalletId = 0x7fff7ffd;
const data = beginCell()
  .storeUint(0, 8) // WalletTg storage revision
  .storeUint(0, 32) // seqno
  .storeUint(subwalletId, 32) // official testnet subwallet id used by upstream tests
  .storeBuffer(oldPublicKey)
  .endCell();

const address = contractAddress(0, { code: trampolineCode, data });
const blockchain = await Blockchain.create();
blockchain.now = 1_800_000_000;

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

const snapshotId = "sandbox-emulated-state-before-rotation";
const resolvedBefore = await resolveWalletTgPublicKey({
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
    return {
      snapshotId,
      exitCode: getterResult.exitCode,
      publicKeyHex: readGetterKey(getterResult).toString("hex"),
    };
  },
});

assert.ok(resolvedBefore, "Resolver rejected the synthetic active account before rotation");
assert.deepEqual(Buffer.from(resolvedBefore.publicKey), oldPublicKey);
assert.equal(resolvedBefore.snapshotId, snapshotId);

// WalletTg requires a proof signed by the NEW key over:
// tag(96) || workchain(int8) || wallet address hash(uint256).
const rotationProofPayload = beginCell()
  .storeUint(BigInt("0x4B45595F524F544154494F4E"), 96)
  .storeInt(address.workChain, 8)
  .storeBuffer(address.hash)
  .endCell();
const rotationProof = sign(rotationProofPayload.hash(), newKey.secretKey);
const encryptedOldPrivateKey = Buffer.alloc(32, 0x5a);
const validUntil = blockchain.now + 3_600;

const rotationRequest = beginCell()
  .storeUint(0xfbba99c8, 32) // ChangePublicKeyRequestE
  .storeUint(subwalletId, 32)
  .storeUint(validUntil, 32)
  .storeUint(0, 32) // expected seqno
  .storeBuffer(newPublicKey)
  .storeRef(beginCell().storeBuffer(Buffer.from(rotationProof)).endCell())
  .storeRef(beginCell().storeBuffer(encryptedOldPrivateKey).endCell())
  .endCell();

const rotationResult = await blockchain.sendMessage(
  external({
    to: address,
    body: makeExternalEnvelope(rotationRequest, oldKey.secretKey),
  }),
);
assert.equal(rotationResult.transactions.length, 1, "Expected one WalletTg rotation transaction");
const rotationTx = rotationResult.transactions[0];
assert.equal(rotationTx.description.type, "generic");
assert.equal(rotationTx.description.computePhase.exitCode, 0, "WalletTg key rotation transaction failed");

const keyAfterRotation = readGetterKey(
  await blockchain.runGetMethod(address, "get_public_key", []),
);
assert.deepEqual(keyAfterRotation, newPublicKey, "Getter must return the newly rotated key");
assert.equal(address.toRawString(), contractAddress(0, { code: trampolineCode, data }).toRawString());

// A stale request signed by the previous key must fail signature verification (exit code 135).
const staleRequest = beginCell()
  .storeUint(0xfbba99c8, 32)
  .storeUint(subwalletId, 32)
  .storeUint(validUntil, 32)
  .storeUint(1, 32) // current seqno after successful rotation
  .endCell();
let staleExitCode;
try {
  await blockchain.sendMessage(
    external({
      to: address,
      body: makeExternalEnvelope(staleRequest, oldKey.secretKey),
    }),
  );
  assert.fail("WalletTg unexpectedly accepted a request signed by the old key");
} catch (error) {
  // TON Sandbox rejects an unaccepted external message by throwing EmulationError.
  assert.equal(error.exitCode, 135, "Old signing key must fail with InvalidSignature");
  staleExitCode = error.exitCode;
}

// Resolve again after rotation: the adapter must use the current getter value, not the anchor key.
const afterSnapshotId = "sandbox-emulated-state-after-rotation";
const resolvedAfter = await resolveWalletTgPublicKey({
  address: address.toRawString(),
  expectedTrampolineCodeHash: trampolineCode.hash().toString("hex"),
  readAccountState: async ({ address: requestedAddress }) => ({
    address: requestedAddress,
    status: "active",
    codeHash: trampolineCode.hash().toString("hex"),
    snapshotId: afterSnapshotId,
  }),
  runGetPublicKey: async ({ address: requestedAddress, snapshotId: requestedSnapshot }) => {
    assert.equal(requestedAddress, address.toRawString());
    assert.equal(requestedSnapshot, afterSnapshotId);
    const getterResult = await blockchain.runGetMethod(address, "get_public_key", []);
    return {
      snapshotId: afterSnapshotId,
      exitCode: getterResult.exitCode,
      publicKeyHex: readGetterKey(getterResult).toString("hex"),
    };
  },
});

assert.ok(resolvedAfter, "Resolver rejected the active account after key rotation");
assert.deepEqual(Buffer.from(resolvedAfter.publicKey), newPublicKey);
assert.equal(resolvedAfter.snapshotId, afterSnapshotId);

console.log("WalletTg Sandbox getter, real rotation transaction, and resolver checks passed.");
console.log(`Trampoline: ${trampolineCode.hash().toString("hex")}`);
console.log(`Stable account: ${address.toRawString()}`);
console.log("Before rotation: get_public_key returned the original signing key.");
console.log("Rotation: an external WalletTg transaction signed by the old key and proven by the new key succeeded.");
console.log("After rotation: get_public_key returned the new signing key.");
console.log(`Replay protection: a request signed by the old key was rejected with exit code ${staleExitCode}.`);
console.log("Resolver: accepted the current getter key before and after rotation.");
console.log("Scope: local emulator only; no RPC, network account, wallet connection, or on-chain transaction.");
