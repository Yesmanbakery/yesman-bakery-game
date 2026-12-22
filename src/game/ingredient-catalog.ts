/**
 * YESMAN BAKERY — canonical inventory codes for the source recipe catalog.
 *
 * This is a data dictionary only. It does not grant starter stock, set prices,
 * or enable production. Source aliases are preserved in recipe-catalog.ts.
 */

export type IngredientCode =
  | "WHEAT_FLOUR"
  | "SUGAR"
  | "SUGAR_TRAIL"
  | "GUAVA_PASTE"
  | "BAKERY_FAT"
  | "YEAST"
  | "PRESERVATIVE"
  | "ESSENCE"
  | "SALT"
  | "CHEESE"
  | "YELLOW_COLOR"
  | "RED_COLOR"
  | "EGG"
  | "BAKING_POWDER"
  | "COLOR"
  | "WATER";

export type InventoryUnit = "grams" | "units";

type IngredientCatalogEntry = {
  displayName: string;
  inventoryUnit: InventoryUnit | "unverified";
  sourceAliases: readonly string[];
  note?: string;
};

export const INGREDIENT_CATALOG: Readonly<Record<IngredientCode, IngredientCatalogEntry>> = {
  WHEAT_FLOUR: {
    displayName: "Harina de trigo",
    inventoryUnit: "grams",
    sourceAliases: ["Harina"],
    note: "Harina de trigo tradicional de panadería.",
  },
  SUGAR: {
    displayName: "Azúcar blanca",
    inventoryUnit: "grams",
    sourceAliases: ["Azúcar"],
  },
  SUGAR_TRAIL: {
    displayName: "Azúcar de arrastre",
    inventoryUnit: "grams",
    sourceAliases: ["Azúcar/arrastre", "Azúcar de arrastre"],
    note: "Código independiente del azúcar incorporado a la masa.",
  },
  GUAVA_PASTE: {
    displayName: "Bocadillo de guayaba",
    inventoryUnit: "grams",
    sourceAliases: ["Bocadillo"],
  },
  BAKERY_FAT: {
    displayName: "Grasa vegetal para panadería",
    inventoryUnit: "grams",
    sourceAliases: ["Grasa", "Mantequilla"],
    note: "La panadería confirmó que ambos nombres se refieren al mismo producto usado.",
  },
  YEAST: {
    displayName: "Levadura seca granulada",
    inventoryUnit: "grams",
    sourceAliases: ["Levadura"],
  },
  PRESERVATIVE: {
    displayName: "Conservante anti-moho",
    inventoryUnit: "grams",
    sourceAliases: ["Propinato", "Anti-moho", "Anti-mojo"],
    note: "La panadería confirmó que propinato y anti-moho son el mismo producto en uso.",
  },
  ESSENCE: {
    displayName: "Esencia líquida",
    inventoryUnit: "grams",
    sourceAliases: ["Esencia"],
    note: "Conservar las cantidades expresadas en gramos; «al gusto» no es una cantidad reservable.",
  },
  SALT: {
    displayName: "Sal común de cocina",
    inventoryUnit: "grams",
    sourceAliases: ["Sal"],
  },
  CHEESE: {
    displayName: "Queso costeño",
    inventoryUnit: "grams",
    sourceAliases: ["Queso"],
  },
  YELLOW_COLOR: {
    displayName: "Colorante alimentario amarillo",
    inventoryUnit: "grams",
    sourceAliases: ["Color amarillo"],
  },
  RED_COLOR: {
    displayName: "Colorante alimentario rojo",
    inventoryUnit: "grams",
    sourceAliases: ["Color rojo"],
  },
  EGG: {
    displayName: "Huevo de gallina",
    inventoryUnit: "units",
    sourceAliases: ["Huevos"],
    note: "Huevos normales de gallina.",
  },
  BAKING_POWDER: {
    displayName: "Polvo de hornear",
    inventoryUnit: "grams",
    sourceAliases: ["Polvo/hornear"],
  },
  COLOR: {
    displayName: "Colorante alimentario",
    inventoryUnit: "grams",
    sourceAliases: ["Color"],
    note: "El color específico no está identificado en todas las fórmulas.",
  },
  WATER: {
    displayName: "Agua",
    inventoryUnit: "unverified",
    sourceAliases: ["Agua"],
    note: "La unidad de las tres cantidades del recetario está pendiente de cotejo visual.",
  },
};

export type NormalizedRecipeInput = {
  itemCode: IngredientCode;
  quantity: number;
  unit: InventoryUnit;
};

export type RecipeInputNormalization = {
  inputs: readonly NormalizedRecipeInput[];
  blockers: readonly string[];
};

/**
 * Converts only explicit source quantities to the database's grams/units.
 * Ambiguous, qualitative or volume-only amounts remain blocked.
 */
export function normalizeRecipeInventoryInputs(recipe: {
  code: string;
  ingredients: readonly {
    itemCode: string;
    name: string;
    sourceAmount: string;
    quantity: number | null;
    unit: "g" | "kg" | "ml" | "unit" | "qualitative" | "unverified";
  }[];
}): RecipeInputNormalization {
  const totals = new Map<IngredientCode, NormalizedRecipeInput>();
  const blockers: string[] = [];

  for (const ingredient of recipe.ingredients) {
    if (!(ingredient.itemCode in INGREDIENT_CATALOG)) {
      blockers.push(`${ingredient.name}: no tiene código de inventario registrado.`);
      continue;
    }

    const itemCode = ingredient.itemCode as IngredientCode;
    const catalogEntry = INGREDIENT_CATALOG[itemCode];

    if (ingredient.quantity === null || ingredient.unit === "qualitative" || ingredient.unit === "unverified") {
      blockers.push(`${ingredient.name}: cantidad o unidad pendiente (${ingredient.sourceAmount}).`);
      continue;
    }

    if (ingredient.unit === "ml") {
      blockers.push(`${ingredient.name}: no convertir ml a gramos sin una regla validada.`);
      continue;
    }

    const inventoryUnit: InventoryUnit = ingredient.unit === "unit" ? "units" : "grams";
    if (catalogEntry.inventoryUnit !== inventoryUnit) {
      blockers.push(`${ingredient.name}: unidad incompatible con el catálogo (${ingredient.unit}).`);
      continue;
    }

    const quantity = ingredient.unit === "kg" ? ingredient.quantity * 1000 : ingredient.quantity;
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      blockers.push(`${ingredient.name}: la cantidad normalizada no es un entero positivo.`);
      continue;
    }

    const previous = totals.get(itemCode);
    totals.set(itemCode, {
      itemCode,
      quantity: (previous?.quantity ?? 0) + quantity,
      unit: inventoryUnit,
    });
  }

  return { inputs: [...totals.values()], blockers };
}
