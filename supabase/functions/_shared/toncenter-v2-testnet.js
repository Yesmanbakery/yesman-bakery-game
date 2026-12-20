import { Buffer } from "node:buffer";
import { Cell } from "@ton/ton";

const TESTNET_BASE_URL = "https://testnet.toncenter.com/api/v2";
const MAX_CODE_BOC_LENGTH = 65_536;
const UINT256_MAX = (1n << 256n) - 1n;
const RAW_ADDRESS = /^(-?\d+):([0-9a-f]{64})$/i;

function normalizeAddress(value) {
  if (typeof value !== "string") return null;
  const match = RAW_ADDRESS.exec(value);
  if (!match) return null;
  const workchain = Number(match[1]);
  if (!Number.isInteger(workchain) || workchain < -2147483648 || workchain > 2147483647) {
    return null;
  }
  return `${workchain}:${match[2].toLowerCase()}`;
}

function parseBlockId(value) {
  if (!value || !Number.isInteger(value.workchain)
    || typeof value.shard !== "string" || !/^-?\d+$/.test(value.shard)
    || !Number.isSafeInteger(value.seqno) || value.seqno < 0
    || typeof value.root_hash !== "string" || !/^[a-f0-9]{64}$/i.test(value.root_hash)
    || typeof value.file_hash !== "string" || !/^[a-f0-9]{64}$/i.test(value.file_hash)) {
    return null;
  }
  return {
    workchain: value.workchain,
    shard: value.shard,
    seqno: value.seqno,
    rootHash: value.root_hash.toLowerCase(),
    fileHash: value.file_hash.toLowerCase(),
  };
}

function sameBlock(left, right) {
  return left.workchain === right.workchain
    && left.shard === right.shard
    && left.seqno === right.seqno
    && left.rootHash === right.rootHash
    && left.fileHash === right.fileHash;
}

function encodeSnapshot(masterchainSeqno, blockId) {
  return JSON.stringify({ version: 1, masterchainSeqno, blockId });
}

function decodeSnapshot(snapshotId) {
  if (typeof snapshotId !== "string" || snapshotId.length > 512) return null;
  try {
    const value = JSON.parse(snapshotId);
    if (value?.version !== 1 || !Number.isSafeInteger(value.masterchainSeqno)
      || value.masterchainSeqno < 0) return null;
    const blockId = parseBlockId({
      workchain: value.blockId?.workchain,
      shard: value.blockId?.shard,
      seqno: value.blockId?.seqno,
      root_hash: value.blockId?.rootHash,
      file_hash: value.blockId?.fileHash,
    });
    return blockId ? { masterchainSeqno: value.masterchainSeqno, blockId } : null;
  } catch {
    return null;
  }
}

function codeHashFromBoc(value) {
  if (typeof value !== "string" || value.length === 0 || value.length > MAX_CODE_BOC_LENGTH
    || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
    return null;
  }
  try {
    const roots = Cell.fromBoc(Buffer.from(value, "base64"));
    if (roots.length !== 1) return null;
    return roots[0].hash().toString("hex");
  } catch {
    return null;
  }
}

function parseUint256Stack(stack) {
  if (!Array.isArray(stack) || stack.length !== 1 || !Array.isArray(stack[0])
    || stack[0].length !== 2 || stack[0][0] !== "num"
    || typeof stack[0][1] !== "string") return null;
  const encoded = stack[0][1];
  if (!/^(?:0x[0-9a-f]+|\d+)$/i.test(encoded)) return null;
  try {
    const value = BigInt(encoded);
    if (value < 0n || value > UINT256_MAX) return null;
    return value.toString(16).padStart(64, "0");
  } catch {
    return null;
  }
}

/**
 * Read-only TON Center API v2 adapter for WalletTg resolution.
 * This prototype is intentionally restricted to testnet and is not wired
 * into any Edge Function or player-facing flow.
 */
export function createTonCenterV2TestnetClient({
  network = "testnet",
  apiKey,
  fetchImpl = fetch,
  timeoutMs = 8_000,
  minRequestIntervalMs = 1_100,
  nowImpl = Date.now,
  sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
} = {}) {
  if (network !== "testnet") {
    throw new TypeError("This adapter supports testnet only");
  }
  if (apiKey !== undefined && (typeof apiKey !== "string" || apiKey.length > 512)) {
    throw new TypeError("Invalid TON Center API key configuration");
  }
  if (typeof fetchImpl !== "function" || !Number.isSafeInteger(timeoutMs)
    || timeoutMs < 100 || timeoutMs > 30_000
    || !Number.isSafeInteger(minRequestIntervalMs)
    || minRequestIntervalMs < 1_000 || minRequestIntervalMs > 60_000
    || typeof nowImpl !== "function" || typeof sleepImpl !== "function") {
    throw new TypeError("Invalid TON Center client configuration");
  }

  // Serialize requests and conservatively stay below the documented free-tier
  // limit. This queue is local to this client instance, not global across isolates.
  let requestQueue = Promise.resolve();
  let nextRequestAt = 0;

  async function waitForRequestSlot() {
    const slot = requestQueue.then(async () => {
      const waitMs = Math.max(0, nextRequestAt - nowImpl());
      if (waitMs > 0) await sleepImpl(waitMs);
      nextRequestAt = nowImpl() + minRequestIntervalMs;
    });
    requestQueue = slot.catch(() => {});
    await slot;
  }

  async function request(path, body) {
    await waitForRequestSlot();
    const headers = { "content-type": "application/json" };
    if (apiKey) headers["X-API-Key"] = apiKey;
    const response = await fetchImpl(`${TESTNET_BASE_URL}/${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
    if (!response?.ok) throw new Error("TON Center HTTP request failed");
    const payload = await response.json();
    if (payload?.ok !== true || !payload.result) {
      throw new Error("TON Center returned an unsuccessful response");
    }
    return payload.result;
  }

  async function readAccountState({ address }) {
    const wantedAddress = normalizeAddress(address);
    if (!wantedAddress) throw new TypeError("Invalid raw TON address");

    const masterchain = await request("getMasterchainInfo");
    const masterchainSeqno = masterchain.last?.seqno;
    if (!Number.isSafeInteger(masterchainSeqno) || masterchainSeqno < 0) {
      throw new Error("TON Center masterchain snapshot is malformed");
    }

    const account = await request("getAddressInformation", {
      address: wantedAddress,
      seqno: masterchainSeqno,
    });
    const blockId = parseBlockId(account.block_id);
    const codeHash = codeHashFromBoc(account.code);
    if (!blockId || !codeHash) throw new Error("TON Center account state is malformed");

    return {
      address: wantedAddress,
      status: account.state,
      codeHash,
      snapshotId: encodeSnapshot(masterchainSeqno, blockId),
    };
  }

  async function runGetPublicKey({ address, snapshotId }) {
    const wantedAddress = normalizeAddress(address);
    const snapshot = decodeSnapshot(snapshotId);
    if (!wantedAddress || !snapshot) throw new TypeError("Invalid TON snapshot");

    const result = await request("runGetMethod", {
      address: wantedAddress,
      method: "get_public_key",
      stack: [],
      seqno: snapshot.masterchainSeqno,
    });
    const blockId = parseBlockId(result.block_id);
    if (!blockId || !sameBlock(blockId, snapshot.blockId)) {
      throw new Error("TON Center getter snapshot does not match account state");
    }
    if (result.exit_code !== 0 && result.exit_code !== 1) {
      throw new Error("TON Center getter execution failed");
    }
    const publicKeyHex = parseUint256Stack(result.stack);
    if (!publicKeyHex) {
      throw new Error("TON Center getter returned a malformed public key");
    }

    return {
      snapshotId,
      exitCode: 0,
      publicKeyHex,
    };
  }

  return Object.freeze({ readAccountState, runGetPublicKey });
}
