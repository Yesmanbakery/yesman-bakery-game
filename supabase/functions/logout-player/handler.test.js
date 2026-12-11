import test from "node:test";
import assert from "node:assert/strict";
import { createLogoutPlayerHandler } from "./handler.js";
import { hashPlayerSessionToken } from "../_shared/player-session.js";

const TOKEN = "d".repeat(64);

function fixture({ error = null } = {}) {
  const state = { table: null, update: null, tokenHash: null, revokedFilter: false };
  const admin = {
    from(table) {
      state.table = table;
      return {
        update(value) { state.update = value; return this; },
        eq(field, value) { if (field === "token_hash") state.tokenHash = value; return this; },
        is(field, value) { state.revokedFilter = field === "revoked_at" && value === null; return this; },
        then(resolve) { return Promise.resolve({ error }).then(resolve); },
      };
    },
  };
  const handler = createLogoutPlayerHandler({
    createAdminClient: () => admin,
    now: () => new Date("2026-12-11T12:00:00.000Z"),
  });
  return { handler, state };
}

function post(token = TOKEN) {
  return new Request("https://example.test", {
    method: "POST",
    headers: { authorization: `Bearer ${token}` },
  });
}

test("requires a well-formed player session bearer token", async () => {
  const { handler } = fixture();
  assert.equal((await handler(post("invalid"))).status, 401);
});

test("revokes only the hash of the presented token", async () => {
  const { handler, state } = fixture();
  const response = await handler(post());
  assert.equal(response.status, 204);
  assert.equal(state.table, "player_sessions");
  assert.deepEqual(state.update, { revoked_at: "2026-12-11T12:00:00.000Z" });
  assert.equal(state.tokenHash, await hashPlayerSessionToken(TOKEN));
  assert.notEqual(state.tokenHash, TOKEN);
  assert.equal(state.revokedFilter, true);
});

test("returns the same idempotent response for unknown or already revoked tokens", async () => {
  const { handler } = fixture();
  assert.equal((await handler(post("e".repeat(64)))).status, 204);
});

test("does not report logout success when storage fails", async () => {
  const { handler } = fixture({ error: { message: "database unavailable" } });
  assert.equal((await handler(post())).status, 500);
});

test("supports preflight and rejects unsupported methods", async () => {
  const { handler } = fixture();
  assert.equal((await handler(new Request("https://example.test", { method: "OPTIONS" }))).status, 200);
  assert.equal((await handler(new Request("https://example.test", { method: "GET" }))).status, 405);
});
