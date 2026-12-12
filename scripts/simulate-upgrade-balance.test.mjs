import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(
  new URL("./simulate-upgrade-balance.mjs", import.meta.url),
);

test("upgrade balance simulator reports the recurring baseline", () => {
  const output = execFileSync(process.execPath, [scriptPath], {
    encoding: "utf8",
  });

  assert.match(output, /Base contribution per bread:\s+7/);
  assert.match(output, /Base contribution per six-bread cycle:\s+42/);
  assert.match(output, /Fictional units only/);
});

test("upgrade payback rounds up to complete breads and six-bread cycles", () => {
  const output = execFileSync(process.execPath, [scriptPath], {
    encoding: "utf8",
  });

  assert.match(output, /\s+25 \|\s+1 \|\s+8 \|\s+25 \|\s+5/);
  assert.match(output, /\s+25 \|\s+2 \|\s+9 \|\s+13 \|\s+3/);
  assert.match(output, /\s+50 \|\s+2 \|\s+9 \|\s+25 \|\s+5/);
  assert.match(output, /\s+75 \|\s+1 \|\s+8 \|\s+75 \|\s+13/);
  assert.match(output, /\s+75 \|\s+2 \|\s+9 \|\s+38 \|\s+7/);
});
