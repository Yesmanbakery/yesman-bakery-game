import test from "node:test";
import assert from "node:assert/strict";
import {
  createOpaquePlayerSessionToken,
  hashPlayerSessionToken,
  resolvePlayerSession,
} from "./player-session.js";

test("creates a random 256-bit opaque token and stores only its hash", async () => {
  const first = await createOpaquePlayerSessionToken();
  const second = await createOpaquePlayerSessionToken();
  assert.match(first.token, /^[a-f0-9]{64}$/);
  assert.match(first.tokenHash, /^[a-f0-9]{64}$/);
  assert.notEqual(first.token, second.token);
  assert.equal(first.tokenHash, await hashPlayerSessionToken(first.token));
  assert.notEqual(first.token, first.tokenHash);
});

test("rejects malformed tokens before querying storage", async () => {
  let queried = false;
  const admin = { from() { queried = true; throw new Error("must not query"); } };
  await assert.rejects(resolvePlayerSession(admin, "not-a-token"), /Invalid player session token/);
  assert.equal(queried, false);
});

test("resolves an active session by the hash, never by the raw token", async () => {
  const token = "a".repeat(64);
  const expectedHash = await hashPlayerSessionToken(token);
  const calls = [];
  const admin = {
    from(table) {
      calls.push(["from", table]);
      return {
        select(fields) { calls.push(["select", fields]); return this; },
        eq(field, value) { calls.push(["eq", field, value]); return this; },
        is(field, value) { calls.push(["is", field, value]); return this; },
        gt(field, value) { calls.push(["gt", field, value]); return this; },
        async maybeSingle() {
          return { data: { player_id: "player-1", expires_at: "2027-01-01T00:00:00.000Z" }, error: null };
        },
      };
    },
  };
  const result = await resolvePlayerSession(admin, token, new Date("2026-12-11T00:00:00.000Z"));
  assert.deepEqual(result, {
    playerId: "player-1",
    expiresAt: "2027-01-01T00:00:00.000Z",
  });
  assert.deepEqual(calls.find((call) => call[0] === "eq"), ["eq", "token_hash", expectedHash]);
});
