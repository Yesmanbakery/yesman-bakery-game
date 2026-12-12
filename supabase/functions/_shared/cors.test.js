import test from "node:test";
import assert from "node:assert/strict";
import { requireGameCorsOrigin } from "./cors.js";

test("accepts a configured HTTPS origin", () => {
  assert.equal(requireGameCorsOrigin("https://game.example.com"), "https://game.example.com");
});

test("allows localhost HTTP for local development", () => {
  assert.equal(requireGameCorsOrigin("http://localhost:5173"), "http://localhost:5173");
  assert.equal(requireGameCorsOrigin("http://127.0.0.1:5173"), "http://127.0.0.1:5173");
});

test("rejects missing, wildcard, malformed, and non-HTTPS origins", () => {
  for (const value of [undefined, "", "*", "not-a-url", "http://game.example.com"]) {
    assert.throws(() => requireGameCorsOrigin(value));
  }
});

test("rejects paths, credentials, and origin lookalikes", () => {
  for (const value of [
    "https://game.example.com/",
    "https://game.example.com/path",
    "https://user:pass@game.example.com",
    "https://game.example.com.evil.test",
  ]) {
    assert.throws(() => requireGameCorsOrigin(value));
  }
});
