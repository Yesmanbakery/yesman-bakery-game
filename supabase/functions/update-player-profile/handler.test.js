import test from "node:test";
import assert from "node:assert/strict";
import {
  createUpdatePlayerProfileHandler,
  normalizeDisplayName,
} from "./handler.js";

test("normalizes valid nicknames and rejects unsafe values", () => {
  assert.equal(normalizeDisplayName("  Ana   María  "), "Ana María");
  assert.equal(normalizeDisplayName("Panadero_27"), "Panadero_27");
  assert.equal(normalizeDisplayName("x"), null);
  assert.equal(normalizeDisplayName("   "), null);
  assert.equal(normalizeDisplayName("<script>"), null);
  assert.equal(normalizeDisplayName("A".repeat(33)), null);
});

function fixture({ session = { playerId: "player-1" }, updateError = null } = {}) {
  const state = { update: null };
  const admin = {
    async rpc(name) {
      assert.equal(name, "consume_rate_limit");
      return { data: [{ allowed: true, remaining: 4, reset_at: "2026-12-11T13:00:00.000Z" }], error: null };
    },
    from(table) {
      assert.equal(table, "players");
      return {
        update(values) {
          state.update = values;
          return {
            eq(field, value) {
              state[field] = value;
              return this;
            },
            select() {
              return {
                async single() {
                  return {
                    data: updateError ? null : {
                      id: "player-1",
                      display_name: state.update.display_name,
                      telegram_username: "panadero_1",
                    },
                    error: updateError,
                  };
                },
              };
            },
          };
        },
      };
    },
  };
  const handler = createUpdatePlayerProfileHandler({
    createAdminClient: () => admin,
    resolveSession: async () => session,
  });
  return { handler, state };
}

function post(displayName, token = "a".repeat(64)) {
  return new Request("https://example.test", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ displayName }),
  });
}

test("requires a valid bearer token", async () => {
  const { handler } = fixture();
  const response = await handler(post("Ana", "bad"));
  assert.equal(response.status, 401);
});

test("rejects expired or invalid player sessions", async () => {
  const { handler } = fixture({ session: null });
  const response = await handler(post("Ana"));
  assert.equal(response.status, 401);
});

test("updates the nickname only for the authenticated player", async () => {
  const { handler, state } = fixture();
  const response = await handler(post("  Ana María  "));
  assert.equal(response.status, 200);
  assert.equal(state.id, "player-1");
  assert.equal(state.status, "active");
  assert.equal(state.update.display_name, "Ana María");
  const data = await response.json();
  assert.equal(data.player.displayName, "Ana María");
  assert.equal(data.player.username, "panadero_1");
});

test("rejects invalid nicknames without updating the database", async () => {
  const { handler, state } = fixture();
  const response = await handler(post("<img src=x>"));
  assert.equal(response.status, 400);
  assert.equal(state.update, null);
});
