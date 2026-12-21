import test from "node:test";
import assert from "node:assert/strict";
import { beginCell } from "@ton/ton";
import { createTonCenterV2TestnetClient } from "./toncenter-v2-testnet.js";

const address = `0:${"12".repeat(32)}`;
const codeBoc = beginCell().storeUint(0xabc, 12).endCell().toBoc().toString("base64");
const blockId = {
  "@type": "ton.blockIdExt",
  workchain: 0,
  shard: "-9223372036854775808",
  seqno: 765,
  root_hash: "ab".repeat(32),
  file_hash: "cd".repeat(32),
};
const masterchainSeqno = 1234;

function fakeFetch(responses, calls = []) {
  return async (url, options) => {
    calls.push({ url, options });
    const next = responses.shift();
    if (!next) throw new Error("Unexpected request");
    return {
      ok: true,
      json: async () => ({ ok: true, result: next }),
    };
  };
}

function createFastClient(options = {}) {
  let clock = 0;
  return createTonCenterV2TestnetClient({
    minRequestIntervalMs: 1_000,
    nowImpl: () => clock,
    sleepImpl: async (ms) => { clock += ms; },
    ...options,
  });
}

test("pins account state and getter to one testnet masterchain seqno", async () => {
  const calls = [];
  const client = createFastClient({
    apiKey: "test-key",
    fetchImpl: fakeFetch([
      { last: { seqno: masterchainSeqno } },
      { state: "active", code: codeBoc, block_id: blockId },
      { exit_code: 0, stack: [["num", "0x" + "ab".repeat(32)]], block_id: blockId },
    ], calls),
  });

  const account = await client.readAccountState({ address });
  assert.equal(account.status, "active");
  assert.equal(account.address, address);
  assert.equal(account.codeHash, beginCell().storeUint(0xabc, 12).endCell().hash().toString("hex"));
  const getter = await client.runGetPublicKey({ address, snapshotId: account.snapshotId });
  assert.equal(getter.snapshotId, account.snapshotId);
  assert.equal(getter.exitCode, 0);
  assert.equal(getter.publicKeyHex, "ab".repeat(32));

  assert.equal(calls[0].url, "https://testnet.toncenter.com/api/v2/getMasterchainInfo");
  assert.equal(calls[1].url, "https://testnet.toncenter.com/api/v2/getAddressInformation");
  assert.equal(calls[2].url, "https://testnet.toncenter.com/api/v2/runGetMethod");
  assert.equal(JSON.parse(calls[1].options.body).seqno, masterchainSeqno);
  assert.equal(JSON.parse(calls[2].options.body).seqno, masterchainSeqno);
  assert.equal(calls[2].options.headers["X-API-Key"], "test-key");
});

test("rejects getter results whose shard block differs from the account snapshot", async () => {
  const client = createFastClient({
    fetchImpl: fakeFetch([
      { last: { seqno: masterchainSeqno } },
      { state: "active", code: codeBoc, block_id: blockId },
      { exit_code: 0, stack: [["num", "1"]], block_id: { ...blockId, root_hash: "ef".repeat(32) } },
    ]),
  });
  const account = await client.readAccountState({ address });
  await assert.rejects(
    client.runGetPublicKey({ address, snapshotId: account.snapshotId }),
    /snapshot does not match/,
  );
});

test("accepts successful alternative exit code 1", async () => {
  const client = createFastClient({
    fetchImpl: fakeFetch([
      { last: { seqno: masterchainSeqno } },
      { state: "active", code: codeBoc, block_id: blockId },
      { exit_code: 1, stack: [["num", "1"]], block_id: blockId },
    ]),
  });
  const account = await client.readAccountState({ address });
  const getter = await client.runGetPublicKey({ address, snapshotId: account.snapshotId });
  assert.equal(getter.exitCode, 0);
  assert.equal(getter.publicKeyHex, "0".repeat(63) + "1");
});

test("accepts decimal TVM numbers and preserves leading zero bytes", async () => {
  const expected = "00" + "ab".repeat(31);
  const decimal = BigInt("0x" + expected).toString(10);
  const client = createFastClient({
    fetchImpl: fakeFetch([
      { last: { seqno: masterchainSeqno } },
      { state: "active", code: codeBoc, block_id: blockId },
      { exit_code: 0, stack: [["num", decimal]], block_id: blockId },
    ]),
  });
  const account = await client.readAccountState({ address });
  const getter = await client.runGetPublicKey({ address, snapshotId: account.snapshotId });
  assert.equal(getter.publicKeyHex, expected);
});

test("rejects malformed getter stacks, uint256 overflow, and unsuccessful exit codes", async () => {
  const cases = [
    { exit_code: 0, stack: [] },
    { exit_code: 0, stack: [["cell", "not-a-number"]] },
    { exit_code: 0, stack: [["num", "-1"]] },
    { exit_code: 0, stack: [["num", "0x" + "1".repeat(65)]] },
    { exit_code: 0, stack: [["num", "1"], ["num", "2"]] },
    { exit_code: 9, stack: [["num", "1"]] },
  ];
  for (const result of cases) {
    const client = createFastClient({
      fetchImpl: fakeFetch([
        { last: { seqno: masterchainSeqno } },
        { state: "active", code: codeBoc, block_id: blockId },
        { ...result, block_id: blockId },
      ]),
    });
    const account = await client.readAccountState({ address });
    await assert.rejects(
      client.runGetPublicKey({ address, snapshotId: account.snapshotId }),
    );
  }
});

test("rejects non-testnet configuration and malformed API key configuration", () => {
  assert.throws(() => createTonCenterV2TestnetClient({ network: "mainnet" }));
  assert.throws(() => createTonCenterV2TestnetClient({ apiKey: 123 }));
});

test("fails closed on an unsuccessful provider envelope", async () => {
  const client = createFastClient({
    fetchImpl: async () => ({ ok: true, json: async () => ({ ok: false, error: "rate limited" }) }),
  });
  await assert.rejects(client.readAccountState({ address }));
});


test("spaces provider requests by at least the configured interval", async () => {
  let clock = 0;
  const calls = [];
  const client = createFastClient({
    minRequestIntervalMs: 1_100,
    nowImpl: () => clock,
    sleepImpl: async (ms) => { clock += ms; },
    fetchImpl: async (url, options) => {
      calls.push({ url, at: clock, options });
      const next = [
        { last: { seqno: masterchainSeqno } },
        { state: "active", code: codeBoc, block_id: blockId },
        { exit_code: 0, stack: [["num", "1"]], block_id: blockId },
      ][calls.length - 1];
      return { ok: true, json: async () => ({ ok: true, result: next }) };
    },
  });

  const account = await client.readAccountState({ address });
  await client.runGetPublicKey({ address, snapshotId: account.snapshotId });

  assert.deepEqual(calls.map((call) => call.at), [0, 1_100, 2_200]);
});

test("serializes concurrent requests through one per-client rate limiter", async () => {
  let clock = 0;
  const calls = [];
  const responses = [
    { last: { seqno: masterchainSeqno } },
    { last: { seqno: masterchainSeqno } },
    { state: "active", code: codeBoc, block_id: blockId },
    { state: "active", code: codeBoc, block_id: blockId },
  ];
  const client = createFastClient({
    minRequestIntervalMs: 1_100,
    nowImpl: () => clock,
    sleepImpl: async (ms) => { clock += ms; },
    fetchImpl: async (url) => {
      calls.push({ url, at: clock });
      return { ok: true, json: async () => ({ ok: true, result: responses.shift() }) };
    },
  });

  await Promise.all([
    client.readAccountState({ address }),
    client.readAccountState({ address }),
  ]);

  assert.deepEqual(calls.map((call) => call.at), [0, 1_100, 2_200, 3_300]);
});

test("rejects unsafe request intervals and clock hooks", () => {
  assert.throws(() => createTonCenterV2TestnetClient({ minRequestIntervalMs: 999 }));
  assert.throws(() => createTonCenterV2TestnetClient({ minRequestIntervalMs: 60_001 }));
  assert.throws(() => createTonCenterV2TestnetClient({ nowImpl: 1 }));
});
