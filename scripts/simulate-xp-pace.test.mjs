import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(
  new URL("./simulate-xp-pace.mjs", import.meta.url),
);

test("XP pacing reports expected order counts for reward scenarios", () => {
  const output = execFileSync(process.execPath, [scriptPath], { encoding: "utf8" });
  assert.match(output, /\s+5 \|\s+20 \|\s+180/);
  assert.match(output, /\s+10 \|\s+10 \|\s+90/);
  assert.match(output, /\s+15 \|\s+7 \|\s+60/);
});

test("XP pacing reports approximate days for activity scenarios", () => {
  const output = execFileSync(process.execPath, [scriptPath], { encoding: "utf8" });
  assert.match(output, /\s+1 \|\s+90/);
  assert.match(output, /\s+3 \|\s+30/);
  assert.match(output, /\s+5 \|\s+18/);
});
