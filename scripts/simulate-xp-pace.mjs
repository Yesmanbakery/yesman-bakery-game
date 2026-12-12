#!/usr/bin/env node

/**
 * XP pacing sensitivity model.
 * Fictional progression units only; does not alter game state.
 */
const XP_PER_LEVEL = 100;
const TARGET_LEVEL = 10;
const XP_REWARDS = [5, 10, 15];
const DAILY_ORDERS = [1, 3, 5];

function ceilDiv(numerator, denominator) {
  return Math.ceil(numerator / denominator);
}

function ordersToReachLevel(level, xpPerOrder) {
  if (!Number.isInteger(level) || level < 1) {
    throw new Error("Level must be a positive integer.");
  }
  if (!Number.isInteger(xpPerOrder) || xpPerOrder <= 0) {
    throw new Error("XP per order must be a positive integer.");
  }
  const requiredXp = (level - 1) * XP_PER_LEVEL;
  return ceilDiv(requiredXp, xpPerOrder);
}

function main() {
  console.log("YESMAN BAKERY — XP pacing sensitivity");
  console.log("Fictional scenarios; not approved balance values.\n");
  console.log("XP/order | Orders to next level | Orders to level 10");
  console.log("---------|----------------------|-------------------");
  for (const reward of XP_REWARDS) {
    console.log(
      `${String(reward).padStart(8)} | ` +
      `${String(ceilDiv(XP_PER_LEVEL, reward)).padStart(20)} | ` +
      `${String(ordersToReachLevel(TARGET_LEVEL, reward)).padStart(17)}`,
    );
  }

  const currentOrdersToLevel10 = ordersToReachLevel(TARGET_LEVEL, 10);
  console.log("\nOrders/day | Approx. days to level 10");
  console.log("-----------|-------------------------");
  for (const ordersPerDay of DAILY_ORDERS) {
    console.log(
      `${String(ordersPerDay).padStart(10)} | ` +
      `${String(ceilDiv(currentOrdersToLevel10, ordersPerDay)).padStart(23)}`,
    );
  }
}

main();
