const RAW_ADDRESS = /^(-?\d+):([0-9a-f]{64})$/i;
const HEX_32_BYTES = /^[0-9a-f]{64}$/i;

function normalizeRawAddress(value) {
  if (typeof value !== "string") return null;
  const match = RAW_ADDRESS.exec(value);
  if (!match) return null;

  const workchain = Number(match[1]);
  if (!Number.isInteger(workchain) || workchain < -2147483648 || workchain > 2147483647) {
    return null;
  }

  return `${workchain}:${match[2].toLowerCase()}`;
}

/**
 * Resolve the current WalletTg signing key through an injected, server-side
 * account reader. The reader must fetch account state and execute the getter
 * against the same immutable network snapshot (for example, one masterchain
 * block sequence number). This module does not perform RPC itself.
 *
 * Returns null on any mismatch or provider failure. Never falls back to a
 * key supplied by the client or extracted from trampoline storage.
 */
export async function resolveWalletTgPublicKey({
  address,
  expectedTrampolineCodeHash,
  readAccountState,
  runGetPublicKey,
}) {
  const wantedAddress = normalizeRawAddress(address);
  if (!wantedAddress
    || typeof expectedTrampolineCodeHash !== "string"
    || !HEX_32_BYTES.test(expectedTrampolineCodeHash)
    || typeof readAccountState !== "function"
    || typeof runGetPublicKey !== "function") {
    return null;
  }

  try {
    const account = await readAccountState({ address: wantedAddress });
    if (!account || normalizeRawAddress(account.address) !== wantedAddress
      || account.status !== "active"
      || typeof account.codeHash !== "string"
      || account.codeHash.toLowerCase() !== expectedTrampolineCodeHash.toLowerCase()
      || typeof account.snapshotId !== "string"
      || account.snapshotId.length === 0
      || account.snapshotId.length > 128) {
      return null;
    }

    const getter = await runGetPublicKey({
      address: wantedAddress,
      snapshotId: account.snapshotId,
    });
    if (!getter || getter.snapshotId !== account.snapshotId || getter.exitCode !== 0
      || typeof getter.publicKeyHex !== "string"
      || !HEX_32_BYTES.test(getter.publicKeyHex)) {
      return null;
    }

    const publicKeyHex = getter.publicKeyHex.toLowerCase();
    return {
      address: wantedAddress,
      publicKey: Uint8Array.from(
        publicKeyHex.match(/.{2}/g),
        (byte) => Number.parseInt(byte, 16),
      ),
      snapshotId: account.snapshotId,
    };
  } catch {
    return null;
  }
}
