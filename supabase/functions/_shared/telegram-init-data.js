const encoder = new TextEncoder();

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqualHex(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function sortEntries(entries) {
  return entries.sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
}

/**
 * Validate Telegram Mini App initData with the bot-token HMAC-SHA-256 method.
 * Never call this with initDataUnsafe or data reconstructed by the browser.
 */
export async function validateTelegramInitData(
  initData,
  botToken,
  {
    nowSeconds = Math.floor(Date.now() / 1000),
    maxAgeSeconds = 300,
    maxFutureSkewSeconds = 30,
  } = {},
) {
  if (typeof initData !== "string" || initData.length === 0 || initData.length > 16_384) {
    throw new Error("Invalid Telegram initData");
  }
  if (typeof botToken !== "string" || botToken.length === 0) {
    throw new Error("Telegram bot token is not configured");
  }

  const params = new URLSearchParams(initData);
  const entries = Array.from(params.entries());
  const seenKeys = new Set();
  for (const [key] of entries) {
    if (seenKeys.has(key)) throw new Error("Duplicate Telegram initData field");
    seenKeys.add(key);
  }

  const receivedHash = params.get("hash");
  const authDateText = params.get("auth_date");
  const userText = params.get("user");
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash) || !authDateText || !userText) {
    throw new Error("Required Telegram initData fields are missing");
  }

  const authDate = Number(authDateText);
  if (!Number.isSafeInteger(authDate) || authDate <= 0) {
    throw new Error("Invalid Telegram auth_date");
  }
  if (authDate > nowSeconds + maxFutureSkewSeconds || nowSeconds - authDate > maxAgeSeconds) {
    throw new Error("Telegram initData has expired");
  }

  const dataCheckString = sortEntries(entries.filter(([key]) => key !== "hash"))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretDerivationKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode("WebAppData"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const secretKeyBytes = await crypto.subtle.sign(
    "HMAC",
    secretDerivationKey,
    encoder.encode(botToken),
  );
  const validationKey = await crypto.subtle.importKey(
    "raw",
    secretKeyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const calculatedHash = toHex(await crypto.subtle.sign(
    "HMAC",
    validationKey,
    encoder.encode(dataCheckString),
  ));

  if (!constantTimeEqualHex(calculatedHash, receivedHash.toLowerCase())) {
    throw new Error("Telegram initData signature is invalid");
  }

  let user;
  try {
    user = JSON.parse(userText);
  } catch {
    throw new Error("Telegram user data is malformed");
  }

  if (!user || typeof user !== "object" || !Number.isSafeInteger(user.id) || user.id <= 0) {
    throw new Error("Telegram user identity is invalid");
  }

  const username = typeof user.username === "string"
    && /^[A-Za-z0-9_]{5,32}$/.test(user.username)
    ? user.username
    : null;

  return {
    telegramUserId: String(user.id),
    username,
    firstName: typeof user.first_name === "string" ? user.first_name.slice(0, 64) : "",
    lastName: typeof user.last_name === "string" ? user.last_name.slice(0, 64) : "",
    authDate,
  };
}
