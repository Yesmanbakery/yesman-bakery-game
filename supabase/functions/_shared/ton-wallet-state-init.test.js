import test from "node:test";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import {
  beginCell,
  contractAddress,
  storeStateInit,
  WalletContractV1R1,
  WalletContractV1R2,
  WalletContractV1R3,
  WalletContractV2R1,
  WalletContractV2R2,
  WalletContractV3R1,
  WalletContractV3R2,
  WalletContractV4 as WalletContractV4R2,
  WalletContractV5Beta,
  WalletContractV5R1,
} from "@ton/ton";
import { resolveTonWalletStateInit } from "./ton-wallet-state-init.js";

const PUBLIC_KEY = Buffer.from("ab".repeat(32), "hex");
const walletTypes = [
  ["v1r1", WalletContractV1R1],
  ["v1r2", WalletContractV1R2],
  ["v1r3", WalletContractV1R3],
  ["v2r1", WalletContractV2R1],
  ["v2r2", WalletContractV2R2],
  ["v3r1", WalletContractV3R1],
  ["v3r2", WalletContractV3R2],
  ["v4r2", WalletContractV4R2],
  ["v5beta", WalletContractV5Beta],
  ["v5r1", WalletContractV5R1],
];

function stateInitBase64(stateInit) {
  return beginCell().store(storeStateInit(stateInit)).endCell().toBoc().toString("base64");
}

function fixture(Contract) {
  const wallet = Contract.create({ workchain: 0, publicKey: PUBLIC_KEY });
  return {
    address: contractAddress(0, wallet.init).toRawString(),
    walletStateInit: stateInitBase64(wallet.init),
  };
}

for (const [version, Contract] of walletTypes) {
  test(`extracts the public key and validates the derived address for ${version}`, () => {
    const input = fixture(Contract);
    const result = resolveTonWalletStateInit({
      ...input,
      advertisedPublicKey: PUBLIC_KEY.toString("hex"),
    });
    assert.ok(result);
    assert.equal(result.walletVersion, version);
    assert.equal(result.address, input.address);
    assert.deepEqual(Buffer.from(result.publicKey), PUBLIC_KEY);
  });
}

test("rejects a StateInit whose derived address differs from the claimed address", () => {
  const input = fixture(WalletContractV4R2);
  const wrongAddress = `0:${"cd".repeat(32)}`;
  assert.equal(resolveTonWalletStateInit({ ...input, address: wrongAddress }), null);
});

test("rejects an advertised public key that disagrees with StateInit", () => {
  const input = fixture(WalletContractV4R2);
  assert.equal(resolveTonWalletStateInit({
    ...input,
    advertisedPublicKey: "cd".repeat(32),
  }), null);
});

test("does not trust malformed advertised public keys", () => {
  const input = fixture(WalletContractV4R2);
  assert.equal(resolveTonWalletStateInit({
    ...input,
    advertisedPublicKey: "not-a-public-key",
  }), null);
});

test("rejects an unsupported wallet code instead of falling back to client key data", () => {
  const wallet = WalletContractV4R2.create({ workchain: 0, publicKey: PUBLIC_KEY });
  const unsupportedStateInit = {
    ...wallet.init,
    code: beginCell().storeUint(0, 1).endCell(),
  };
  const input = {
    address: contractAddress(0, unsupportedStateInit).toRawString(),
    walletStateInit: stateInitBase64(unsupportedStateInit),
    advertisedPublicKey: PUBLIC_KEY.toString("hex"),
  };
  assert.equal(resolveTonWalletStateInit(input), null);
});

test("rejects malformed StateInit encoding and non-raw addresses", () => {
  assert.equal(resolveTonWalletStateInit({
    address: "not-an-address",
    walletStateInit: "not-base64",
  }), null);
  const input = fixture(WalletContractV4R2);
  assert.equal(resolveTonWalletStateInit({
    ...input,
    walletStateInit: "not-base64",
  }), null);
});
