import test from "node:test";
import assert from "node:assert/strict";
import { validateTelegramInitData } from "./telegram-init-data.js";

const botToken = "123456:TEST_BOT_TOKEN";
const fixedNow = 1_800_000_000;

async function signInitData(fields) {
  const entries = Object.entries(fields).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  const dataCheckString = entries.map(([key, value]) => `${key}=${value}`).join("\n");
  const encoder = new TextEncoder();
  const derivationKey = await crypto.subtle.importKey(
    "raw", encoder.encode("WebAppData"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const secret = await crypto.subtle.sign("HMAC", derivationKey, encoder.encode(botToken));
  const validationKey = await crypto.subtle.importKey(
    "raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const hashBytes = new Uint8Array(await crypto.subtle.sign(
    "HMAC", validationKey, encoder.encode(dataCheckString),
  ));
  const hash = Array.from(hashBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return new URLSearchParams([...entries, ["hash", hash]]).toString();
}

function baseFields(overrides = {}) {
  return {
    auth_date: String(fixedNow),
    query_id: "AAE-test-query",
    user: JSON.stringify({ id: 1234567890123, first_name: "Panadero", username: "panadero_1" }),
    ...overrides,
  };
}

test("accepts valid signed Telegram initData and returns a text user ID", async () => {
  const initData = await signInitData(baseFields());
  const user = await validateTelegramInitData(initData, botToken, { nowSeconds: fixedNow });
  assert.deepEqual(user, {
    telegramUserId: "1234567890123",
    username: "panadero_1",
    firstName: "Panadero",
    lastName: "",
    authDate: fixedNow,
  });
});

test("rejects tampered user data", async () => {
  const params = new URLSearchParams(await signInitData(baseFields()));
  const user = JSON.parse(params.get("user"));
  user.first_name = "Intruso";
  params.set("user", JSON.stringify(user));
  const initData = params.toString();
  await assert.rejects(
    validateTelegramInitData(initData, botToken, { nowSeconds: fixedNow }),
    /signature is invalid/,
  );
});

test("rejects expired initData", async () => {
  const initData = await signInitData(baseFields({ auth_date: String(fixedNow - 301) }));
  await assert.rejects(
    validateTelegramInitData(initData, botToken, { nowSeconds: fixedNow }),
    /has expired/,
  );
});

test("rejects timestamps too far in the future", async () => {
  const initData = await signInitData(baseFields({ auth_date: String(fixedNow + 31) }));
  await assert.rejects(
    validateTelegramInitData(initData, botToken, { nowSeconds: fixedNow }),
    /has expired/,
  );
});

test("rejects duplicate query fields", async () => {
  const initData = await signInitData(baseFields());
  await assert.rejects(
    validateTelegramInitData(`${initData}&user=forged`, botToken, { nowSeconds: fixedNow }),
    /Duplicate/,
  );
});

test("rejects missing or malformed hash", async () => {
  await assert.rejects(
    validateTelegramInitData("auth_date=1800000000&user=%7B%7D", botToken, { nowSeconds: fixedNow }),
    /Required/,
  );
});

test("rejects a signed payload with malformed user JSON", async () => {
  const initData = await signInitData(baseFields({ user: "{not-json" }));
  await assert.rejects(
    validateTelegramInitData(initData, botToken, { nowSeconds: fixedNow }),
    /user data is malformed/,
  );
});

test("rejects non-positive or unsafe Telegram IDs", async () => {
  const initData = await signInitData(baseFields({
    user: JSON.stringify({ id: Number.MAX_SAFE_INTEGER + 1 }),
  }));
  await assert.rejects(
    validateTelegramInitData(initData, botToken, { nowSeconds: fixedNow }),
    /identity is invalid/,
  );
});

test("does not trust an invalid optional username", async () => {
  const initData = await signInitData(baseFields({
    user: JSON.stringify({ id: 42, first_name: "Ana", username: "bad!" }),
  }));
  const user = await validateTelegramInitData(initData, botToken, { nowSeconds: fixedNow });
  assert.equal(user.telegramUserId, "42");
  assert.equal(user.username, null);
});
