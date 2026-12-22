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
  "ROLLY",
  "PAN_CORTADO",
  "PAN_DE_QUESO",
  "GALLETA_AMARILLA",
  "AREPA_DE_LENGUA",
  "PANOCHA_GRANDE",
  "PAN_DE_COCO",
  "PANOCHITA",
  "GALLETA_PUNTO_ROJO",
  "GALLETA_DE_LECHE",
  "GALLETA_DE_QUESO",
  "ROSCON_500",
  "GUSANO",
  "MINI",
];

assert.equal(PLANNED_RECIPES.length, 14, "catalog must contain the 14 documented source recipes");
assert.deepEqual(PLANNED_RECIPES.map(({ code }) => code), expectedCodes, "source recipe codes and order must remain explicit");
assert.equal(new Set(PLANNED_RECIPES.map(({ code }) => code)).size, 14, "recipe codes must be unique");
assert.equal(new Set(PLANNED_RECIPES.map(({ sourcePage }) => sourcePage)).size, 14, "each source page must map to one recipe");

for (const recipe of PLANNED_RECIPES) {
  assert.ok(recipe.name.trim(), `${recipe.code}: name is required`);
  assert.ok(recipe.batchLabel.trim(), `${recipe.code}: source batch label is required`);
  assert.ok(recipe.sourcePage >= 1 && recipe.sourcePage <= 14, `${recipe.code}: source page must be 1–14`);
  assert.equal(recipe.enabled, false, `${recipe.code}: source recipe must remain disabled`);
  assert.equal(recipe.costingStatus, "pending-market-validation", `${recipe.code}: costing must remain pending`);
  assert.ok(recipe.ingredients.length > 0, `${recipe.code}: at least one ingredient is required`);

  for (const item of recipe.ingredients) {
    assert.ok(item.itemCode.trim(), `${recipe.code}: ingredient item code is required`);
    assert.ok(item.name.trim(), `${recipe.code}: source ingredient name is required`);
    assert.ok(item.sourceAmount.trim(), `${recipe.code}/${item.itemCode}: original amount must be preserved`);
    if (item.quantity !== null) {
      assert.ok(Number.isFinite(item.quantity) && item.quantity > 0, `${recipe.code}/${item.itemCode}: normalized quantity must be positive`);
      assert.ok(["g", "kg", "ml", "unit"].includes(item.unit), `${recipe.code}/${item.itemCode}: normalized unit is required`);
    }
    if (item.unit === "unverified") {
      assert.equal(item.quantity, null, `${recipe.code}/${item.itemCode}: do not normalize an unverified amount`);
      assert.equal(item.status, "needs-confirmation");
    }
  }

  for (const item of recipe.operationalItems) {
    assert.ok(item.name.trim(), `${recipe.code}: operational item name is required`);
    assert.ok(item.sourceAmount.trim(), `${recipe.code}: operational source amount must be preserved`);
    assert.ok(["packaging", "reusable-equipment"].includes(item.kind));
  }
}

const codes = new Set(PLANNED_RECIPES.map(({ code }) => code));
assert.ok(!codes.has("BREAD_HOUSE"), "existing house bread must not be redefined");
assert.ok(!codes.has("COOKIES_HOME"), "existing home cookies must not be redefined");
assert.ok(!codes.has("PANDEBONO"), "unconfirmed assistant-proposed recipes must not replace the user's source catalog");
assert.ok(!codes.has("CROISSANT"), "unconfirmed assistant-proposed recipes must not replace the user's source catalog");

const sourceByCode = new Map(PLANNED_RECIPES.map((recipe) => [recipe.code, recipe]));
assert.equal(sourceByCode.get("GALLETA_DE_LECHE").ingredients.some(({ itemCode }) => itemCode === "MILK"), false, "do not invent milk where the source formula does not list it");
assert.equal(sourceByCode.get("GALLETA_AMARILLA").sourceStatus, "review-required", "preserve the source's eliminate/find-solution note");
assert.equal(sourceByCode.get("GUSANO").referenceYield, undefined, "do not invent an unrecorded commercial yield");
assert.ok(sourceByCode.get("PAN_CORTADO").ingredients.some(({ sourceAmount, unit, quantity }) => sourceAmount === "8 kg" && unit === "kg" && quantity === 8), "preserve the consolidated 8 kg Pan cortado flour transcription");
assert.ok(sourceByCode.get("PAN_CORTADO").ingredients.some(({ itemCode, unit }) => itemCode === "BAKERY_FAT" && unit === "unverified"), "keep Pan cortado butter unit flagged for visual verification");
assert.ok(sourceByCode.get("AREPA_DE_LENGUA").ingredients.some(({ itemCode, quantity, unit }) => itemCode === "WHEAT_FLOUR" && quantity === 14 && unit === "kg"), "preserve 14 kg Arepa de lengua flour transcription");
assert.ok(sourceByCode.get("AREPA_DE_LENGUA").ingredients.some(({ itemCode, quantity, unit }) => itemCode === "SALT" && quantity === 120 && unit === "g"), "preserve 120 g Arepa de lengua salt transcription");
assert.ok(sourceByCode.get("PANOCHA_GRANDE").ingredients.some(({ itemCode, quantity, unit }) => itemCode === "BAKERY_FAT" && quantity === 250 && unit === "g"), "preserve 250 g Panocha grande butter transcription");
assert.ok(sourceByCode.get("GALLETA_DE_LECHE").ingredients.some(({ itemCode, sourceAmount, unit }) => itemCode === "WATER" && sourceAmount.startsWith("1.800") && unit === "unverified"), "preserve unresolved 1,800 water amount for Galleta de leche");
assert.ok(sourceByCode.get("ROSCON_500").operationalItems.some(({ sourceAmount }) => sourceAmount === "20 unidades"), "preserve 20 reusable trays from consolidated notes");
assert.ok(sourceByCode.get("ROSCON_500").notes.some((note) => note.includes("500")), "preserve unresolved Roscón de 500 name");

console.log("Recipe catalog validation passed: all 14 source recipes, source amounts preserved, ambiguous units blocked, and every recipe disabled.");
