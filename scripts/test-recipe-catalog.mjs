import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../src/game/recipe-catalog.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { PLANNED_RECIPES } = await import(moduleUrl);

const expectedCodes = [
  "PAN_ALINADO",
  "PANDEBONO",
  "ALMOJABANA",
  "PANDEYUCA",
  "MOGOLLA",
  "ROLLO_CANELA",
  "CROISSANT",
  "BROWNIE",
];

assert.equal(PLANNED_RECIPES.length, expectedCodes.length, "catalog must contain exactly eight planned recipes");
assert.deepEqual(PLANNED_RECIPES.map(({ code }) => code), expectedCodes, "recipe codes and order must remain explicit");
assert.equal(new Set(PLANNED_RECIPES.map(({ code }) => code)).size, PLANNED_RECIPES.length, "recipe codes must be unique");
assert.equal(new Set(PLANNED_RECIPES.map(({ outputItemCode }) => outputItemCode)).size, PLANNED_RECIPES.length, "output item codes must be unique");

for (const recipe of PLANNED_RECIPES) {
  assert.ok(recipe.name.trim(), `${recipe.code}: name is required`);
  assert.ok(Number.isInteger(recipe.outputQuantity) && recipe.outputQuantity > 0, `${recipe.code}: output quantity must be a positive integer`);
  assert.ok(Number.isFinite(recipe.referenceDurationSeconds) && recipe.referenceDurationSeconds > 0, `${recipe.code}: duration must be positive`);
  assert.equal(recipe.enabled, false, `${recipe.code}: new recipe must remain disabled`);
  assert.equal(recipe.costingStatus, "pending-market-validation", `${recipe.code}: costing must remain pending`);
  assert.ok(recipe.ingredients.length > 0, `${recipe.code}: at least one ingredient is required`);

  for (const item of recipe.ingredients) {
    assert.ok(item.itemCode.trim(), `${recipe.code}: ingredient item code is required`);
    assert.ok(item.name.trim(), `${recipe.code}: ingredient name is required`);
    assert.ok(Number.isFinite(item.quantity) && item.quantity > 0, `${recipe.code}/${item.itemCode}: quantity must be positive`);
    assert.equal(item.unit, "grams", `${recipe.code}/${item.itemCode}: unexpected unit`);
  }
}

assert.ok(!expectedCodes.includes("BREAD_HOUSE"), "existing house bread must not be redefined");
assert.ok(!expectedCodes.includes("COOKIES_HOME"), "existing home cookies must not be redefined");

const cinnamonRoll = PLANNED_RECIPES.find(({ code }) => code === "ROLLO_CANELA");
const cinnamonSugar = cinnamonRoll.ingredients
  .filter(({ itemCode }) => itemCode === "SUGAR")
  .reduce((total, item) => total + item.quantity, 0);
assert.equal(cinnamonSugar, 280, "cinnamon roll sugar total must include 160 g dough + 120 g filling");

console.log("Recipe catalog validation passed: 8 unique recipes, valid positive quantities, all disabled, cinnamon-roll sugar split reconciled.");
