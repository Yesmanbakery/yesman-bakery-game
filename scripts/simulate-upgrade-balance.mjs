#!/usr/bin/env node

/**
 * Sensitivity model for the first hypothetical oven upgrade.
 * All values are fictional game units. This script does not change game state.
 */

const BASE = Object.freeze({
  flourPricePerKg: 5,
  flourKgPerBread: 2,
  operatingCostPerBread: 8,
  orderRevenuePerBread: 25,
  breadsPerCycle: 6,
});

const investmentOptions = [25, 50, 75];
const savingsOptions = [1, 2];

function ceilDiv(numerator, denominator) {
  return Math.ceil(numerator / denominator);
}

function simulate(investment, savingPerBread) {
  if (!Number.isInteger(investment) || investment <= 0) {
    throw new Error("Investment must be a positive integer.");
  }
  if (!Number.isInteger(savingPerBread) || savingPerBread <= 0) {
    throw new Error("Saving per bread must be a positive integer.");
  }

  const flourCost = BASE.flourPricePerKg * BASE.flourKgPerBread;
  const baseCost = flourCost + BASE.operatingCostPerBread;
  const upgradedOperatingCost = BASE.operatingCostPerBread - savingPerBread;

  if (upgradedOperatingCost < 0) {
    throw new Error("Upgrade cannot reduce operating cost below zero.");
  }

  const baseContribution = BASE.orderRevenuePerBread - baseCost;
  const upgradedContribution =
    BASE.orderRevenuePerBread - flourCost - upgradedOperatingCost;
  const breadsToPayback = ceilDiv(investment, savingPerBread);

  return {
    investment,
    savingPerBread,
    baseContribution,
    upgradedContribution,
    breadsToPayback,
    sixBreadCyclesToPayback: ceilDiv(
      breadsToPayback,
      BASE.breadsPerCycle,
    ),
  };
}

function main() {
  const flourCost = BASE.flourPricePerKg * BASE.flourKgPerBread;
  const baseContribution =
    BASE.orderRevenuePerBread - flourCost - BASE.operatingCostPerBread;

  if (baseContribution !== 7) {
    throw new Error(`Unexpected baseline contribution: ${baseContribution}`);
  }

  console.log("YESMAN BAKERY — hypothetical oven upgrade sensitivity");
  console.log("Fictional units only. Not an approved in-game price or effect.\n");
  console.log("Base contribution per bread:", baseContribution);
  console.log("Base contribution per six-bread cycle:", baseContribution * BASE.breadsPerCycle);
  console.log("");
  console.log("Investment | Saving/bread | New contribution | Breads to payback | Six-bread cycles");
  console.log("-----------|--------------|------------------|-------------------|-----------------");

  for (const investment of investmentOptions) {
    for (const saving of savingsOptions) {
      const result = simulate(investment, saving);
      console.log(
        `${String(result.investment).padStart(10)} | ` +
        `${String(result.savingPerBread).padStart(12)} | ` +
        `${String(result.upgradedContribution).padStart(16)} | ` +
        `${String(result.breadsToPayback).padStart(17)} | ` +
        `${String(result.sixBreadCyclesToPayback).padStart(15)}`,
      );
    }
  }
}

main();
