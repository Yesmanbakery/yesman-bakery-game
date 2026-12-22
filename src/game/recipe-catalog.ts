/**
 * YESMAN BAKERY — additive recipe catalog draft.
 *
 * These recipes are intentionally NOT enabled in gameplay yet.
 * Do not wire this registry into production, orders, missions or rewards
 * until ingredient inventory, pricing, fulfillment and regression tests land.
 *
 * Existing BREAD_HOUSE and COOKIES_HOME definitions remain owned by their
 * current implementations and are not redefined here.
 */

export type RecipeIngredientUnit = "grams";

export type PlannedRecipeIngredient = {
  itemCode: string;
  name: string;
  quantity: number;
  unit: RecipeIngredientUnit;
};

export type PlannedRecipe = {
  code: string;
  name: string;
  category: "bread" | "pastry" | "dessert";
  outputItemCode: string;
  outputQuantity: number;
  ingredients: readonly PlannedRecipeIngredient[];
  /** Approximate real-world batch duration; not the browser-demo timer. */
  referenceDurationSeconds: number;
  enabled: false;
  costingStatus: "pending-market-validation";
};

const ingredient = (
  itemCode: string,
  name: string,
  quantity: number,
): PlannedRecipeIngredient => ({ itemCode, name, quantity, unit: "grams" });

export const PLANNED_RECIPES: readonly PlannedRecipe[] = [
  {
    code: "PAN_ALINADO",
    name: "Pan aliñado",
    category: "bread",
    outputItemCode: "PAN_ALINADO",
    outputQuantity: 20,
    ingredients: [
      ingredient("WHEAT_FLOUR", "Harina de trigo", 1000),
      ingredient("FRESH_CHEESE", "Queso fresco", 250),
      ingredient("MILK", "Leche", 250),
      ingredient("EGG", "Huevo", 100),
      ingredient("SUGAR", "Azúcar", 40),
      ingredient("MARGARINE", "Margarina", 80),
      ingredient("YEAST", "Levadura", 20),
      ingredient("SALT", "Sal", 15),
      ingredient("WATER", "Agua", 250),
    ],
    referenceDurationSeconds: 5400,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "PANDEBONO",
    name: "Pandebono",
    category: "bread",
    outputItemCode: "PANDEBONO",
    outputQuantity: 20,
    ingredients: [
      ingredient("YUCA_STARCH", "Almidón de yuca", 500),
      ingredient("CORN_STARCH", "Almidón de maíz", 100),
      ingredient("QUESO_COSTENO", "Queso costeño", 300),
      ingredient("CUAJADA", "Cuajada", 200),
      ingredient("EGG", "Huevo", 100),
      ingredient("SUGAR", "Azúcar", 20),
      ingredient("MILK", "Leche", 100),
    ],
    referenceDurationSeconds: 3600,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "ALMOJABANA",
    name: "Almojábana",
    category: "bread",
    outputItemCode: "ALMOJABANA",
    outputQuantity: 20,
    ingredients: [
      ingredient("CORN_FLOUR", "Harina de maíz", 400),
      ingredient("CUAJADA", "Cuajada", 400),
      ingredient("FRESH_CHEESE", "Queso fresco", 200),
      ingredient("EGG", "Huevo", 100),
      ingredient("SUGAR", "Azúcar", 30),
      ingredient("MILK", "Leche", 100),
    ],
    referenceDurationSeconds: 3600,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "PANDEYUCA",
    name: "Pandeyuca",
    category: "bread",
    outputItemCode: "PANDEYUCA",
    outputQuantity: 20,
    ingredients: [
      ingredient("YUCA_STARCH", "Almidón de yuca", 500),
      ingredient("QUESO_COSTENO", "Queso costeño", 350),
      ingredient("EGG", "Huevo", 100),
      ingredient("MILK", "Leche", 100),
      ingredient("SALT", "Sal", 8),
    ],
    referenceDurationSeconds: 3000,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "MOGOLLA",
    name: "Mogolla",
    category: "bread",
    outputItemCode: "MOGOLLA",
    outputQuantity: 20,
    ingredients: [
      ingredient("WHEAT_FLOUR", "Harina de trigo", 1000),
      ingredient("PANELA", "Panela", 180),
      ingredient("MARGARINE", "Margarina", 100),
      ingredient("EGG", "Huevo", 100),
      ingredient("YEAST", "Levadura", 20),
      ingredient("SALT", "Sal", 15),
      ingredient("WATER", "Agua", 450),
      ingredient("SPICES", "Especias", 5),
    ],
    referenceDurationSeconds: 5400,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "ROLLO_CANELA",
    name: "Rollo de canela",
    category: "pastry",
    outputItemCode: "ROLLO_CANELA",
    outputQuantity: 16,
    ingredients: [
      ingredient("WHEAT_FLOUR", "Harina de trigo", 1000),
      ingredient("MILK", "Leche", 450),
      ingredient("SUGAR", "Azúcar para la masa", 160),
      ingredient("SUGAR", "Azúcar para el relleno", 120),
      ingredient("EGG", "Huevo", 100),
      ingredient("MARGARINE", "Margarina", 120),
      ingredient("YEAST", "Levadura", 20),
      ingredient("SALT", "Sal", 15),
      ingredient("CINNAMON", "Canela", 25),
    ],
    referenceDurationSeconds: 7200,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "CROISSANT",
    name: "Croissant",
    category: "pastry",
    outputItemCode: "CROISSANT",
    outputQuantity: 16,
    ingredients: [
      ingredient("WHEAT_FLOUR", "Harina de trigo", 1000),
      ingredient("WATER", "Agua", 500),
      ingredient("MILK", "Leche", 100),
      ingredient("LAMINATION_FAT", "Grasa para laminado", 500),
      ingredient("SUGAR", "Azúcar", 80),
      ingredient("YEAST", "Levadura", 25),
      ingredient("SALT", "Sal", 20),
    ],
    referenceDurationSeconds: 14400,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "BROWNIE",
    name: "Brownie",
    category: "dessert",
    outputItemCode: "BROWNIE",
    outputQuantity: 16,
    ingredients: [
      ingredient("CHOCOLATE", "Chocolate", 350),
      ingredient("MARGARINE", "Margarina", 200),
      ingredient("SUGAR", "Azúcar", 300),
      ingredient("EGG", "Huevo", 200),
      ingredient("WHEAT_FLOUR", "Harina de trigo", 150),
      ingredient("COCOA", "Cacao", 50),
      ingredient("SALT", "Sal", 4),
    ],
    referenceDurationSeconds: 5400,
    enabled: false,
    costingStatus: "pending-market-validation",
  },
] as const;
