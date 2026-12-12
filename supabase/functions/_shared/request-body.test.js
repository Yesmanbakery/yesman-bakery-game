import test from "node:test";
import assert from "node:assert/strict";
import { readJsonBody } from "./request-body.js";

test("parses valid JSON within the byte limit", async () => {
  const request = new Request("https://example.test", {
    method: "POST", body: JSON.stringify({ kilograms: 2 }),
  });
  assert.deepEqual(await readJsonBody(request, 100), {
    ok: true, value: { kilograms: 2 },
  });
});

test("rejects an oversized declared body before reading it", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    headers: { "content-length": "20000" },
    body: "{}",
  });
  assert.deepEqual(await readJsonBody(request, 100), {
    ok: false, status: 413, error: "request_too_large",
  });
});

test("rejects oversized bodies even when content length is absent or understated", async () => {
  const request = new Request("https://example.test", {
    method: "POST", body: JSON.stringify({ payload: "x".repeat(200) }),
  });
  assert.deepEqual(await readJsonBody(request, 100), {
    ok: false, status: 413, error: "request_too_large",
  });
});

test("rejects malformed JSON and invalid UTF-8", async () => {
  const malformed = new Request("https://example.test", { method: "POST", body: "{" });
  assert.equal((await readJsonBody(malformed)).error, "invalid_json");

  const invalidUtf8 = new Request("https://example.test", {
    method: "POST",
    body: new Uint8Array([0xc3, 0x28]),
  });
  assert.equal((await readJsonBody(invalidUtf8)).error, "invalid_json");
});
