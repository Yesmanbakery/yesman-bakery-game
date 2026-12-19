const encoder = new TextEncoder();
const TON_PROOF_PREFIX = encoder.encode("ton-proof-item-v2/");
const TON_CONNECT_PREFIX = encoder.encode("ton-connect");
const ALLOWED_NETWORKS = new Set(["-239", "-3"]);

function concatBytes(...parts) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function parseRawAddress(value) {
  if (typeof value !== "string") return null;
  const match = /^(-?\\d+):([a-f0-9]{64})$/i.exec(value);
  if (!match) return null;
  const workchain = Number(match[1]);
  if (!Number.isInteger(workchain) || workchain < -2147483648 || workchain > 2147483647) {
    return null;
  }

  const bytes = new Uint8Array(36);
  new DataView(bytes.buffer).setInt32(0, workchain, false);
  for (let index = 0; index < 32; index += 1) {
    bytes[4 + index] = Number.parseInt(match[2].slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function parseTimestamp(value) {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && !/^\\d+$/.test(value)) return null;
  const timestamp = Number(value);
  return Number.isSafeInteger(timestamp) && timestamp >= 0 ? timestamp : null;
}

function decodeBase64Signature(value) {
  if (typeof value !== "string" || value.length === 0 || value.length > 128) return null;
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
    return null;
  }
  try {
    const binary = atob(value);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return bytes.length === 64 ? bytes : null;
  } catch {
    return null;
  }
}

function isValidExternalDomain(domain) {
  if (typeof domain !== "string" || domain.length === 0 || domain.length > 128) return false;
  if (domain.startsWith(".") || domain.endsWith(".") || !domain.includes(".")) return false;
  return /^[A-Za-z0-9.-]+$/.test(domain)
    && domain.split(".").every((label) => label.length > 0 && label.length <= 63
      && /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label));
}

/**
 * Reconstruct the TON Connect v2 proof digest.
 * The trusted public key and expected challenge must come from server-side
 * state and a separately validated wallet StateInit/account resolver.
 */
export async function buildTonProofSigningDigest({ address, proof }) {
  const addressBytes = parseRawAddress(address);
  const timestamp = parseTimestamp(proof?.timestamp);
  if (!addressBytes || timestamp === null || !proof?.domain || typeof proof.payload !== "string") {
    throw new Error("Invalid TON proof fields");
  }

  const domainBytes = encoder.encode(proof.domain.value);
  if (!isValidExternalDomain(proof.domain.value)
    || !Number.isInteger(proof.domain.lengthBytes)
    || proof.domain.lengthBytes !== domainBytes.length
    || domainBytes.length > 128) {
    throw new Error("Invalid TON proof domain");
  }

  const payloadBytes = encoder.encode(proof.payload);
  if (payloadBytes.length === 0 || payloadBytes.length > 128) {
    throw new Error("Invalid TON proof payload");
  }

  const domainLength = new Uint8Array(4);
  new DataView(domainLength.buffer).setUint32(0, domainBytes.length, true);
  const timestampBytes = new Uint8Array(8);
  new DataView(timestampBytes.buffer).setBigUint64(0, BigInt(timestamp), true);

  const message = concatBytes(
    TON_PROOF_PREFIX,
    addressBytes,
    domainLength,
    domainBytes,
    timestampBytes,
    payloadBytes,
  );
  const messageHash = new Uint8Array(await crypto.subtle.digest("SHA-256", message));
  const prefixedMessage = concatBytes(
    new Uint8Array([0xff, 0xff]),
    TON_CONNECT_PREFIX,
    messageHash,
  );
  return new Uint8Array(await crypto.subtle.digest("SHA-256", prefixedMessage));
}

/**
 * Verify the Ed25519 portion of TON Proof.
 *
 * SECURITY BOUNDARY: trustedPublicKey MUST be resolved server-side from a
 * supported wallet implementation and checked against the wallet address.
 * This function intentionally does not trust account.publicKey from a client
 * and does not parse walletStateInit or query chain state.
 */
export async function verifyTonProofSignature({
  address,
  network,
  proof,
  expectedDomain,
  expectedNetwork,
  expectedPayload,
  trustedPublicKey,
  nowSeconds = Math.floor(Date.now() / 1000),
  maxAgeSeconds = 600,
  maxFutureSkewSeconds = 30,
}) {
  try {
    if (!ALLOWED_NETWORKS.has(network) || network !== expectedNetwork) return false;
    if (!isValidExternalDomain(expectedDomain) || proof?.domain?.value !== expectedDomain) return false;
    if (typeof expectedPayload !== "string" || expectedPayload.length === 0) return false;
    if (proof?.payload !== expectedPayload) return false;
    if (!(trustedPublicKey instanceof Uint8Array) || trustedPublicKey.length !== 32) return false;
    if (!Number.isSafeInteger(nowSeconds) || !Number.isSafeInteger(maxAgeSeconds)
      || !Number.isSafeInteger(maxFutureSkewSeconds) || maxAgeSeconds < 1
      || maxFutureSkewSeconds < 0) return false;

    const timestamp = parseTimestamp(proof?.timestamp);
    if (timestamp === null || timestamp > nowSeconds + maxFutureSkewSeconds
      || nowSeconds - timestamp > maxAgeSeconds) return false;

    const signature = decodeBase64Signature(proof?.signature);
    if (!signature) return false;

    const digest = await buildTonProofSigningDigest({ address, proof });
    const publicKey = await crypto.subtle.importKey(
      "raw",
      trustedPublicKey,
      { name: "Ed25519" },
      false,
      ["verify"],
    );
    return await crypto.subtle.verify("Ed25519", publicKey, signature, digest);
  } catch {
    return false;
  }
}
