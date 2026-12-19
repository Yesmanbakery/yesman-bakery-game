import { Buffer } from "node:buffer";
import {
  Address,
  Cell,
  contractAddress,
  loadStateInit,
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

const MAX_STATE_INIT_BASE64_LENGTH = 32_768;
const PUBLIC_KEY_HEX = /^[0-9a-f]{64}$/i;

function loadWalletV1(slice) {
  slice.loadUint(32);
  return slice.loadBuffer(32);
}

function loadWalletV2(slice) {
  slice.loadUint(32);
  return slice.loadBuffer(32);
}

function loadWalletV3(slice) {
  slice.loadUint(32);
  slice.loadUint(32);
  return slice.loadBuffer(32);
}

function loadWalletV4R2(slice) {
  slice.loadUint(32);
  slice.loadUint(32);
  return slice.loadBuffer(32);
}

function loadWalletV5Beta(slice) {
  slice.loadBoolean();
  slice.loadUint(32);
  slice.loadUintBig(80);
  return slice.loadBuffer(32);
}

function loadWalletV5R1(slice) {
  slice.loadBoolean();
  slice.loadUint(32);
  slice.loadUint(32);
  return slice.loadBuffer(32);
}

// Only fixed-key standard wallets with reviewed, version-specific layouts are
// accepted. V4R1 and non-standard wallets remain unsupported until their exact
// code and parser are independently reviewed. WalletTg needs a live on-chain
// code check and get_public_key flow; it is intentionally not handled here.
const KNOWN_WALLETS = [
  { version: "v1r1", contract: WalletContractV1R1, loadPublicKey: loadWalletV1 },
  { version: "v1r2", contract: WalletContractV1R2, loadPublicKey: loadWalletV1 },
  { version: "v1r3", contract: WalletContractV1R3, loadPublicKey: loadWalletV1 },
  { version: "v2r1", contract: WalletContractV2R1, loadPublicKey: loadWalletV2 },
  { version: "v2r2", contract: WalletContractV2R2, loadPublicKey: loadWalletV2 },
  { version: "v3r1", contract: WalletContractV3R1, loadPublicKey: loadWalletV3 },
  { version: "v3r2", contract: WalletContractV3R2, loadPublicKey: loadWalletV3 },
  { version: "v4r2", contract: WalletContractV4R2, loadPublicKey: loadWalletV4R2 },
  { version: "v5beta", contract: WalletContractV5Beta, loadPublicKey: loadWalletV5Beta },
  { version: "v5r1", contract: WalletContractV5R1, loadPublicKey: loadWalletV5R1 },
].map(({ version, contract, loadPublicKey }) => ({
  version,
  code: contract.create({ workchain: 0, publicKey: Buffer.alloc(32) }).init.code,
  loadPublicKey,
}));

/**
 * Resolve a standard fixed-key wallet public key from untrusted TON Connect
 * walletStateInit. The StateInit-derived address must match the claimed raw
 * address. An advertised publicKey, when supplied, is only a consistency
 * check and is never used as the verification key.
 *
 * Returns null for malformed, mismatched, or unsupported wallet StateInit.
 */
export function resolveTonWalletStateInit({
  address,
  walletStateInit,
  advertisedPublicKey,
}) {
  try {
    if (typeof address !== "string" || !/^-?\d+:[a-f0-9]{64}$/i.test(address)) return null;
    if (typeof walletStateInit !== "string" || walletStateInit.length === 0
      || walletStateInit.length > MAX_STATE_INIT_BASE64_LENGTH
      || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(walletStateInit)) {
      return null;
    }

    if (advertisedPublicKey !== undefined && advertisedPublicKey !== null
      && (typeof advertisedPublicKey !== "string" || !PUBLIC_KEY_HEX.test(advertisedPublicKey))) {
      return null;
    }

    const wantedAddress = Address.parse(address);
    const cells = Cell.fromBoc(Buffer.from(walletStateInit, "base64"));
    if (cells.length !== 1) return null;

    const stateInit = loadStateInit(cells[0].beginParse());
    if (!stateInit.code || !stateInit.data) return null;

    const derivedAddress = contractAddress(wantedAddress.workChain, stateInit);
    if (!derivedAddress.equals(wantedAddress)) return null;

    const match = KNOWN_WALLETS.find(({ code }) => code.equals(stateInit.code));
    if (!match) return null;

    const publicKey = new Uint8Array(match.loadPublicKey(stateInit.data.beginParse()));
    if (publicKey.length !== 32) return null;

    const publicKeyHex = Buffer.from(publicKey).toString("hex");
    if (advertisedPublicKey && publicKeyHex !== advertisedPublicKey.toLowerCase()) return null;

    return {
      address: wantedAddress.toRawString(),
      publicKey,
      walletVersion: match.version,
    };
  } catch {
    return null;
  }
}
