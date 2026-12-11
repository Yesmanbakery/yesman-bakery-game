import test from "node:test";
import assert from "node:assert/strict";
import { consumeRateLimit } from "./rate-limit.js";

test("hashes the rate limit scope before calling the trusted RPC", async () => {
  let args;
  const admin = { async rpc(name, value) {
    assert.equal(name, "consume_rate_limit");
    args = value;
    return { data: [{ allowed: true, remaining: 4, reset_at: "2026-12-11T12:01:00.000Z" }], error: null };
  }};
  const result = await consumeRateLimit(admin, "buy-flour:player-1", 5, 60);
  assert.match(args.p_scope_hash, /^[a-f0-9]{64}$/);
  assert.notEqual(args.p_scope_hash, "buy-flour:player-1");
  assert.equal(args.p_limit, 5);
  assert.equal(args.p_window_seconds, 60);
  assert.deepEqual(result, { allowed: true, remaining: 4, resetAt: "2026-12-11T12:01:00.000Z" });
});

test("returns a denied decision from the database", async () => {
  const admin = { async rpc() {
    return { data: [{ allowed: false, remaining: 0, reset_at: "2026-12-11T12:01:00.000Z" }], error: null };
  }};
  const result = await consumeRateLimit(admin, "buy-flour:player-1", 5, 60);
  assert.equal(result.allowed, false);
  assert.equal(result.remaining, 0);
});

test("fails closed when the rate limit service fails", async () => {
  const admin = { async rpc() { return { data: null, error: { message: "unavailable" } }; }};
  await assert.rejects(() => consumeRateLimit(admin, "scope", 5, 60));
});

test("rejects invalid scopes before calling the database", async () => {
  const admin = { async rpc() { throw new Error("must not be called"); }};
  await assert.rejects(() => consumeRateLimit(admin, "", 5, 60));
});
