import test from "node:test";
import assert from "node:assert/strict";
import { isAllowedRequestOrigin } from "./request-origin.js";

const configured = "https://game.example.com";

test("allows requests with the exact configured origin", () => {
  const request = new Request("https://api.example.com", {
    headers: { origin: configured },
  });
  assert.equal(isAllowedRequestOrigin(request, configured), true);
});

test("rejects different, lookalike, null, and malformed browser origins", () => {
  for (const origin of [
    "https://attacker.example",
    "https://game.example.com.attacker.example",
    "null",
    "not-an-origin",
  ]) {
    const request = new Request("https://api.example.com", { headers: { origin } });
    assert.equal(isAllowedRequestOrigin(request, configured), false, origin);
  }
});

test("allows requests without Origin for non-browser clients", () => {
  const request = new Request("https://api.example.com");
  assert.equal(isAllowedRequestOrigin(request, configured), true);
});

test("fails closed if browser Origin is present but configuration is missing or wildcard", () => {
  const request = new Request("https://api.example.com", {
    headers: { origin: configured },
  });
  assert.equal(isAllowedRequestOrigin(request, undefined), false);
  assert.equal(isAllowedRequestOrigin(request, "*"), false);
});
