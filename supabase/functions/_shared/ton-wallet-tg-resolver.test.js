import test from "node:test";
import assert from "node:assert/strict";
import { resolveWalletTgPublicKey } from "./ton-wallet-tg-resolver.js";

const address = `0:${"12".repeat(32)}`;
const codeHash = "91".repeat(32);
const publicKeyHex = "ab".repeat(32);
const snapshotId = "masterchain:12345";

function dependencies(overrides = {}) {
  return {
    address,
    expectedTrampolineCodeHash: codeHash,
    readAccountState: async () => ({
      address,
      status: "active",
      codeHash,
      snapshotId,
    }),
    runGetPublicKey: async () => ({
      snapshotId,
      exitCode: 0,
      publicKeyHex,
    }),
    ...overrides,
  };
}

test("returns the current key only when account and getter share a snapshot", async () => {
  const result = await resolveWalletTgPublicKey(dependencies());
  assert.ok(result);
  assert.equal(result.address, address);
  assert.equal(result.snapshotId, snapshotId);
  assert.deepEqual(Buffer.from(result.publicKey), Buffer.from(publicKeyHex, "hex"));
});

test("rejects inactive accounts without calling the getter", async () => {
  let getterCalled = false;
  const result = await resolveWalletTgPublicKey(dependencies({
    readAccountState: async () => ({ address, status: "uninitialized", codeHash, snapshotId }),
    runGetPublicKey: async () => { getterCalled = true; },
  }));
  assert.equal(result, null);
  assert.equal(getterCalled, false);
});

test("rejects a code hash that is not the official trampoline", async () => {
  const result = await resolveWalletTgPublicKey(dependencies({
    readAccountState: async () => ({
      address, status: "active", codeHash: "ff".repeat(32), snapshotId,
    }),
  }));
  assert.equal(result, null);
});

test("rejects an account response for a different address", async () => {
  const result = await resolveWalletTgPublicKey(dependencies({
    readAccountState: async () => ({
      address: `0:${"34".repeat(32)}`, status: "active", codeHash, snapshotId,
    }),
  }));
  assert.equal(result, null);
});

test("rejects getter results from a different snapshot", async () => {
  const result = await resolveWalletTgPublicKey(dependencies({
    runGetPublicKey: async () => ({
      snapshotId: "masterchain:12346", exitCode: 0, publicKeyHex,
    }),
  }));
  assert.equal(result, null);
});

test("rejects getter errors and malformed public keys", async () => {
  assert.equal(await resolveWalletTgPublicKey(dependencies({
    runGetPublicKey: async () => ({ snapshotId, exitCode: 32, publicKeyHex }),
  })), null);

  assert.equal(await resolveWalletTgPublicKey(dependencies({
    runGetPublicKey: async () => ({ snapshotId, exitCode: 0, publicKeyHex: "abcd" }),
  })), null);
});

test("fails closed when the account provider throws", async () => {
  const result = await resolveWalletTgPublicKey(dependencies({
    readAccountState: async () => { throw new Error("provider unavailable"); },
  }));
  assert.equal(result, null);
});
