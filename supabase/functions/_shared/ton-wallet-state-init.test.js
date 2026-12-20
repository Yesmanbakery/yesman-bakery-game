import test from "node:test";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import {
  beginCell,
  Cell,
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


test("resolves an independently published TON wallet StateInit fixture", () => {
  // Same external interoperability fixture as the TON Proof test.
  const result = resolveTonWalletStateInit({
    address: "0:83ae019a23a8162beaa5cb0ebdc56668b2eac6c6ba51808812915b206a152dc5",
    walletStateInit: "te6cckECFgEAArEAAgE0AgEAUYAAAAA///+IvOIjLL7fwNzMP0gs70ruKr3mzxYhjTbYs7u0PB6FzPugART/APSkE/S88sgLAwIBIAYEAQLyBQEeINcLH4IQc2lnbrry4Ip/EQIBSBAHAgEgCQgAGb5fD2omhAgKDrkPoCwCASANCgIBSAwLABGyYvtRNDXCgCAAF7Ml+1E0HHXIdcLH4AIBbg8OABmvHfaiaEAQ65DrhY/AABmtznaiaEAg65Drhf/AAtzQINdJwSCRW49jINcLHyCCEGV4dG69IYIQc2ludL2wkl8D4IIQZXh0brqOtIAg1yEB0HTXIfpAMPpE+Cj6RDBYvZFb4O1E0IEBQdch9AWDB/QOb6ExkTDhgEDXIXB/2zzgMSDXSYECgLmRMOBw4hIRAeaO8O2i7fshgwjXIgKDCNcjIIAg1yHTH9Mf0x/tRNDSANMfINMf0//XCgAK+QFAzPkQmiiUXwrbMeHywIffArNQB7Dy0IRRJbry4IVQNrry4Ib4I7vy0IgikvgA3gGkf8jKAMsfAc8Wye1UIJL4D95w2zzYEgP27aLt+wL0BCFukmwhjkwCIdc5MHCUIccAs44tAdcoIHYeQ2wg10nACPLgkyDXSsAC8uCTINcdBscSwgBSMLDy0InXTNc5MAGk6GwShAe78uCT10rAAPLgk+1V4tIAAcAAkVvg69csCBQgkXCWAdcsCBwS4lIQseMPINdKFRQTABCTW9sx4ddM0AByMNcsCCSOLSHy4JLSAO1E0NIAURO68tCPVFAwkTGcAYEBQNch1woA8uCO4sjKAFjPFsntVJPywI3iAJYB+kAB+kT4KPpEMFi68uCR7UTQgQFB1xj0BQSdf8jKAEAEgwf0U/Lgi44UA4MH9Fvy4Iwi1woAIW4Bs7Dy0JDiyFADzxYS9ADJ7VSiwRtT",
    advertisedPublicKey: "79c446597dbf81b9987e9059de95dc557bcd9e2c431a6db1677768783d0b99f7",
  });
  assert.ok(result);
  assert.equal(result.address, "0:83ae019a23a8162beaa5cb0ebdc56668b2eac6c6ba51808812915b206a152dc5");
  assert.equal(Buffer.from(result.publicKey).toString("hex"), "79c446597dbf81b9987e9059de95dc557bcd9e2c431a6db1677768783d0b99f7");
});


test("rejects the official WalletTg trampoline StateInit instead of trusting its anchor key", () => {
  // Official WalletTg trampoline BOC from ton-blockchain/tg-wallet-contract.
  const trampolineBoc = "te6cckEBAQEAGgAAMP8AIJgh10mDCLnyQN+Ahfgz0O0eIO1T2WlCfjk=";
  const [trampolineCode] = Cell.fromBoc(Buffer.from(trampolineBoc, "base64"));
  assert.equal(
    trampolineCode.hash().toString("hex"),
    "9149ae51c1e4689710cebf7830297b16acfbadb363a920a537893e7ffeeca768",
  );

  // WalletTg Storage: revision:uint8, seqno:uint32, subwalletId:uint32, publicKey:uint256.
  const data = beginCell()
    .storeUint(0, 8)
    .storeUint(0, 32)
    .storeUint(0x7fff7ffd, 32)
    .storeBuffer(PUBLIC_KEY)
    .endCell();
  const stateInit = { code: trampolineCode, data };
  const input = {
    address: contractAddress(0, stateInit).toRawString(),
    walletStateInit: stateInitBase64(stateInit),
    advertisedPublicKey: PUBLIC_KEY.toString("hex"),
  };

  assert.equal(resolveTonWalletStateInit(input), null);
});
