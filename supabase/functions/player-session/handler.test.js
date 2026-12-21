import test from "node:test";
import assert from "node:assert/strict";
import { createPlayerSessionHandler } from "./handler.js";
import { hashPlayerSessionToken } from "../_shared/player-session.js";

function fixture({ status = "active", coins = 120, rpcError = null, sessionRpcError = null } = {}) {
  const state = { profile: null, session: null, rpcCalls: 0, rpcNames: [], reads: 0, validateCalls: 0 };
  const admin = {
    from(table) {
      if (table === "players") return {
        upsert(values, options) {
          state.profile = { values, options };
          return { select() { return { async single() {
            state.reads += 1;
            return { data: { id: "player-uuid", status, display_name: "Panadero" }, error: null };
          } }; } };
        },
      };
      return { select() { return { eq() { return { async single() {
        return { data: { coins }, error: null };
      } }; } }; } };
    },
    async rpc(name, args) {
      if (name === "consume_rate_limit") {
        return { data: [{ allowed: true, remaining: 4, reset_at: "2026-12-11T12:10:00.000Z" }], error: null };
      }
      state.rpcCalls += 1;
      state.rpcName = name;
      state.rpcArgs = args;
      state.rpcNames.push({ name, args });
      if (name === "create_player_session") {
        state.session = {
          player_id: args.p_player_id,
          token_hash: args.p_token_hash,
          expires_at: args.p_expires_at,
        };
        return { data: sessionRpcError ? null : "session-uuid", error: sessionRpcError };
      }
      return { data: null, error: rpcError };
    },
  };
  const handler = createPlayerSessionHandler({
    validateInitData: async (value) => {
      state.validateCalls += 1;
      if (value !== "valid") throw new Error("invalid");
      return { telegramUserId: "123456789", username: "panadero_1" };
    },
    createAdminClient: () => admin,
    getBotToken: () => "server-secret",
  });
  return { handler, state };
}

function post(body) {
  return new Request("https://example.test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("rejects requests without signed Telegram data", async () => {
  const { handler } = fixture();
  const response = await handler(post({}));
  assert.equal(response.status, 400);
});

test("rejects non-JSON content before reading or validating Telegram data", async () => {
  const { handler, state } = fixture();
  const request = new Request("https://example.test", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: "not-json",
  });
  const response = await handler(request);
  assert.equal(response.status, 415);
  assert.equal(state.validateCalls, 0);
  assert.equal(state.profile, null);
});

test("rejects an oversized JSON body before Telegram signature validation", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ payload: "x".repeat(20_001) }));
  assert.equal(response.status, 413);
  assert.equal(state.validateCalls, 0);
  assert.equal(state.profile, null);
});

test("rejects oversized initData before Telegram signature validation", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ initData: "x".repeat(16_385) }));
  assert.equal(response.status, 413);
  assert.equal(state.validateCalls, 0);
  assert.equal(state.profile, null);
});

test("rejects forged Telegram data before touching player storage", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ initData: "forged" }));
  assert.equal(response.status, 401);
  assert.equal(state.profile, null);
});

test("creates or recovers a verified profile and initializes its wallet", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ initData: "valid" }));
  assert.equal(response.status, 200);
  assert.equal(state.profile.values.telegram_user_id, "123456789");
  assert.equal(state.profile.options.onConflict, "telegram_user_id");
  assert.deepEqual(state.rpcNames.map((call) => call.name), [
    "initialize_player_wallet",
    "initialize_player_inventory",
    "initialize_player_orders",
    "create_player_session",
  ]);
  const sessionCall = state.rpcNames.find((call) => call.name === "create_player_session");
  assert.equal(sessionCall.args.p_player_id, "player-uuid");
  assert.equal(sessionCall.args.p_token_hash, state.session.token_hash);
  assert.equal(sessionCall.args.p_expires_at, state.session.expires_at);
  assert.ok(state.rpcNames.every((call) => call.args.p_player_id === "player-uuid"));
  const data = await response.json();
  assert.equal(data.player.telegramUserId, "123456789");
  assert.equal(data.wallet.coins, 120);
  assert.match(data.session.accessToken, /^[a-f0-9]{64}$/);
  assert.equal(state.session.player_id, "player-uuid");
  assert.equal(state.session.token_hash, await hashPlayerSessionToken(data.session.accessToken));
  assert.notEqual(state.session.token_hash, data.session.accessToken);
  assert.ok(Date.parse(data.session.expiresAt) > Date.now());
});

test("blocks players whose account is not active", async () => {
  const { handler, state } = fixture({ status: "blocked" });
  const response = await handler(post({ initData: "valid" }));
  assert.equal(response.status, 403);
  assert.equal(state.rpcCalls, 0);
});

test("does not open a session if wallet initialization fails", async () => {
  const { handler } = fixture({ rpcError: new Error("database unavailable") });
  const response = await handler(post({ initData: "valid" }));
  assert.equal(response.status, 500);
});

test("does not return a bearer token if atomic session creation fails", async () => {
  const { handler, state } = fixture({ sessionRpcError: new Error("database unavailable") });
  const response = await handler(post({ initData: "valid" }));
  assert.equal(response.status, 500);
  assert.equal(state.session.token_hash?.length, 64);
  assert.notEqual(state.session.token_hash, undefined);
  const body = await response.json();
  assert.equal(body.session, undefined);
});
