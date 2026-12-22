import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const compile = (source) => ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText;
const recipeSource = await readFile(new URL("../src/game/recipe-catalog.ts", import.meta.url), "utf8");
const ingredientSource = await readFile(new URL("../src/game/ingredient-catalog.ts", import.meta.url), "utf8");
const recipeModuleUrl = `data:text/javascript;base64,${Buffer.from(compile(recipeSource)).toString("base64")}`;
const ingredientModuleUrl = `data:text/javascript;base64,${Buffer.from(compile(ingredientSource)).toString("base64")}`;
const { PLANNED_RECIPES } = await import(recipeModuleUrl);
const { INGREDIENT_CATALOG, normalizeRecipeInventoryInputs } = await import(ingredientModuleUrl);
const sourceByCode = new Map(PLANNED_RECIPES.map((recipe) => [recipe.code, recipe]));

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

for (const recipe of PLANNED_RECIPES) {
  for (const item of recipe.ingredients) {
    assert.ok(item.itemCode in INGREDIENT_CATALOG, `${recipe.code}/${item.itemCode}: ingredient must exist in the canonical inventory dictionary`);
  }
  const normalized = normalizeRecipeInventoryInputs(recipe);
  for (const input of normalized.inputs) {
    assert.ok(Number.isSafeInteger(input.quantity) && input.quantity > 0, `${recipe.code}/${input.itemCode}: normalized inventory quantity must be a positive integer`);
    assert.ok(["grams", "units"].includes(input.unit), `${recipe.code}/${input.itemCode}: normalized inventory unit must match the database contract`);
  }
}

assert.notEqual(INGREDIENT_CATALOG.SUGAR, INGREDIENT_CATALOG.SUGAR_TRAIL, "dough sugar and topping sugar must remain separate inventory codes");
assert.equal(INGREDIENT_CATALOG.EGG.inventoryUnit, "units", "eggs are counted in units");
assert.equal(INGREDIENT_CATALOG.WATER.inventoryUnit, "unverified", "water unit must remain blocked until confirmed");
assert.ok(normalizeRecipeInventoryInputs(sourceByCode.get("MINI")).blockers.length === 0, "Mini's fully quantified ingredient list can be normalized for inventory mapping");
assert.ok(normalizeRecipeInventoryInputs(sourceByCode.get("ROLLY")).blockers.length >= 2, "Rolly's al-gusto ingredients must block inventory normalization");
assert.ok(normalizeRecipeInventoryInputs(sourceByCode.get("PAN_CORTADO")).blockers.some((reason) => reason.includes("Mantequilla")), "Pan cortado's pending butter unit must block normalization");
assert.ok(normalizeRecipeInventoryInputs(sourceByCode.get("GALLETA_PUNTO_ROJO")).blockers.some((reason) => reason.includes("Agua")), "Galleta punto rojo's water unit must block normalization");

const codes = new Set(PLANNED_RECIPES.map(({ code }) => code));
assert.ok(!codes.has("BREAD_HOUSE"), "existing house bread must not be redefined");
assert.ok(!codes.has("COOKIES_HOME"), "existing home cookies must not be redefined");
assert.ok(!codes.has("PANDEBONO"), "unconfirmed assistant-proposed recipes must not replace the user's source catalog");
assert.ok(!codes.has("CROISSANT"), "unconfirmed assistant-proposed recipes must not replace the user's source catalog");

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
