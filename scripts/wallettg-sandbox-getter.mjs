import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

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

const result = await blockchain.runGetMethod(address, "get_public_key", []);
assert.equal(result.exitCode, 0, `WalletTg getter failed with exit code ${result.exitCode}`);

const reader = new TupleReader(result.stack);
const resolvedPublicKey = reader.readBigNumber();
assert.equal(resolvedPublicKey, BigInt(`0x${publicKey.toString("hex")}`));

console.log("WalletTg Sandbox getter smoke test passed.");
console.log(`Trampoline: ${trampolineCode.hash().toString("hex")}`);
console.log(`Derived account: ${address.toRawString()}`);
console.log("Getter: get_public_key returned the exact synthetic active-account key.");
console.log("Scope: local emulator only; no RPC, network account, wallet connection, or on-chain transaction.");
