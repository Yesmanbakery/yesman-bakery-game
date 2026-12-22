/**
 * YESMAN BAKERY — source-faithful catalog of the 14 documented bakery formulas.
 *
 * Source: the user's 14-product recipe workbook and illustrated recipe sheets.
 * Every recipe remains disabled until source ambiguities, bakery validation,
 * costing, inventory mapping and production/fulfillment tests are complete.
 *
 * Do not connect this draft to gameplay, orders, missions or rewards yet.
 * Existing BREAD_HOUSE and COOKIES_HOME implementations are not redefined.
 */

export type RecipeAmountUnit =
  | "g"
  | "kg"
  | "ml"
  | "unit"
  | "qualitative"
  | "unverified";

export type PlannedRecipeIngredient = {
  itemCode: string;
  /** Ingredient name as written/transcribed in the source formula. */
  name: string;
  /** Exact source amount string; retained even when its unit is unclear. */
  sourceAmount: string;
  /** Normalized value only when the transcription supports it safely. */
  quantity: number | null;
  unit: RecipeAmountUnit;
  status: "transcribed" | "needs-confirmation";
  note?: string;
};

export type RecipeOperationalItem = {
  name: string;
  sourceAmount: string;
  kind: "packaging" | "reusable-equipment";
  note?: string;
};

export type PlannedRecipe = {
  code: string;
  name: string;
  sourceName?: string;
  sourcePage: number;
  batchLabel: string;
  ingredients: readonly PlannedRecipeIngredient[];
  operationalItems: readonly RecipeOperationalItem[];
  /** Yield transcribed from production notes; not yet measured/validated. */
  referenceYield?: {
    quantity: number;
    unit: "packages" | "boxes";
    note?: string;
  };
  sourceStatus: "transcribed" | "needs-confirmation" | "review-required";
  notes: readonly string[];
  enabled: false;
  costingStatus: "pending-market-validation";
};

const g = (
  itemCode: string,
  name: string,
  sourceAmount: string,
  quantity: number,
): PlannedRecipeIngredient => ({
  itemCode, name, sourceAmount, quantity, unit: "g", status: "transcribed",
});

const kg = (
  itemCode: string,
  name: string,
  sourceAmount: string,
  quantity: number,
): PlannedRecipeIngredient => ({
  itemCode, name, sourceAmount, quantity, unit: "kg", status: "transcribed",
});

const units = (
  itemCode: string,
  name: string,
  sourceAmount: string,
  quantity: number,
): PlannedRecipeIngredient => ({
  itemCode, name, sourceAmount, quantity, unit: "unit", status: "transcribed",
});

const qualitative = (
  itemCode: string,
  name: string,
  sourceAmount: string,
): PlannedRecipeIngredient => ({
  itemCode, name, sourceAmount, quantity: null, unit: "qualitative", status: "transcribed",
});

const unverified = (
  itemCode: string,
  name: string,
  sourceAmount: string,
  note: string,
): PlannedRecipeIngredient => ({
  itemCode, name, sourceAmount, quantity: null, unit: "unverified",
  status: "needs-confirmation", note,
});

const bag = (sourceAmount = "1 paquete"): RecipeOperationalItem => ({
  name: "Bolsa",
  sourceAmount,
  kind: "packaging",
  note: "Las bolsas transparentes son de varios tamaños y se cierran manualmente.",
});

const tray = (sourceAmount: string, note?: string): RecipeOperationalItem => ({
  name: "Bandeja",
  sourceAmount,
  kind: "reusable-equipment",
  note: note ?? "Bandeja reutilizable de horno; no es ingrediente ni empaque.",
});

export const PLANNED_RECIPES: readonly PlannedRecipe[] = [
  {
    code: "ROLLY",
    name: "Rolly",
    sourcePage: 1,
    batchLabel: "Media arroba",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "6.500 g", 6500),
      g("SUGAR", "Azúcar", "1.500 g", 1500),
      g("GUAVA_PASTE", "Bocadillo", "500 g", 500),
      g("BAKERY_FAT", "Grasa", "500 g", 500),
      g("YEAST", "Levadura", "40 g", 40),
      g("PRESERVATIVE", "Anti-mojo", "10 g", 10),
      qualitative("ESSENCE", "Esencia", "Al gusto"),
      qualitative("SALT", "Sal", "Al gusto"),
    ],
    operationalItems: [bag()],
    referenceYield: { quantity: 40, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "transcribed",
    notes: ["La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "PAN_CORTADO",
    name: "Pan cortado",
    sourcePage: 2,
    batchLabel: "Media arroba",
    ingredients: [
      unverified("WHEAT_FLOUR", "Harina", "8.400", "La hoja original muestra 8.400 sin unidad; una transcripción previa lo interpretó como 8 kg. No fijar la unidad sin confirmación."),
      unverified("BAKERY_FAT", "Mantequilla", "500", "La hoja original muestra 500 sin unidad."),
      g("SUGAR", "Azúcar", "1.500", 1500),
      g("YEAST", "Levadura", "100 g", 100),
      g("SALT", "Sal", "60 g", 60),
      g("ESSENCE", "Esencia", "30 g", 30),
      g("PRESERVATIVE", "Propinato", "10 g", 10),
      kg("CHEESE", "Queso", "2 kl", 2),
      kg("SUGAR_TRAIL", "Azúcar/arrastre", "4 kl", 4),
    ],
    operationalItems: [],
    referenceYield: { quantity: 56, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["Conservar azúcar/arrastre como insumo separado del azúcar de la masa.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "PAN_DE_QUESO",
    name: "Pan de queso",
    sourcePage: 3,
    batchLabel: "Media arroba",
    ingredients: [
      kg("WHEAT_FLOUR", "Harina", "9 kl", 9),
      g("SUGAR", "Azúcar", "1.500", 1500),
      g("BAKERY_FAT", "Grasa", "500 gr", 500),
      g("YEAST", "Levadura", "60 gr", 60),
      g("PRESERVATIVE", "Anti-mojo", "10 gr", 10),
      qualitative("ESSENCE", "Esencia", "Al gusto"),
      g("SALT", "Sal", "60 gr", 60),
      unverified("SUGAR_TRAIL", "Azúcar/arrastre", "1.400", "La hoja no imprime unidad junto a 1.400; la transcripción previa lo normalizó como gramos."),
      kg("CHEESE", "Queso", "1 kl", 1),
    ],
    operationalItems: [{
      name: "Bolsa",
      sourceAmount: "2000",
      kind: "packaging",
      note: "La hoja original registra «2000»; la unidad y el significado no están confirmados. Una transcripción previa lo convirtió en 1 unidad.",
    }],
    referenceYield: { quantity: 60, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["No reemplazar el valor original de bolsa «2000» por 1 paquete hasta cotejarlo.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "GALLETA_AMARILLA",
    name: "Galleta amarilla",
    sourcePage: 4,
    batchLabel: "Media arroba",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "6.500", 6500),
      g("SUGAR", "Azúcar", "1.500", 1500),
      g("BAKERY_FAT", "Mantequilla", "500 gr", 500),
      g("SALT", "Sal", "60 gr", 60),
      g("YEAST", "Levadura", "60 gr", 60),
      g("ESSENCE", "Esencia", "20 gr", 20),
      g("PRESERVATIVE", "Propinato", "10 gr", 10),
      g("CHEESE", "Queso", "500 gr", 500),
      g("SUGAR_TRAIL", "Azúcar/arrastre", "500 gr", 500),
      g("YELLOW_COLOR", "Color amarillo", "10 gr", 10),
    ],
    operationalItems: [bag()],
    referenceYield: { quantity: 15, unit: "packages", note: "Rendimiento transcrito; la hoja también contiene las notas «ELIMINAR» y «Buscar solución»." },
    sourceStatus: "review-required",
    notes: ["La hoja original contiene las notas manuscritas «ELIMINAR» y «Buscar solución»; mantener bloqueada hasta aclarar esa decisión.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "AREPA_DE_LENGUA",
    name: "Arepa de lengua",
    sourceName: "Lengua",
    sourcePage: 5,
    batchLabel: "No indicado",
    ingredients: [
      unverified("WHEAT_FLOUR", "Harina", "1.40 kl", "La hoja se lee «1.40 kl». La transcripción previa propuso 14 kg, pero debe confirmarse con la imagen original."),
      kg("BAKERY_FAT", "Mantequilla", "1 kl", 1),
      g("SUGAR", "Azúcar", "2.500", 2500),
      kg("SUGAR_TRAIL", "Azúcar/arrastre", "1.500", 1.5),
      unverified("SALT", "Sal", "1.20 gr", "La anotación original se lee «1.20 gr»; no corregirla sin confirmación."),
      g("YEAST", "Levadura", "100", 100),
      g("ESSENCE", "Esencia", "30", 30),
    ],
    operationalItems: [],
    referenceYield: { quantity: 72, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["El índice la llama «Arepa de lengua» y la hoja individual «Lengua».", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "PANOCHA_GRANDE",
    name: "Panocha grande",
    sourcePage: 6,
    batchLabel: "3 kilos",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "4.500", 4500),
      g("SUGAR", "Azúcar", "800 gr", 800),
      unverified("BAKERY_FAT", "Mantequilla", "2.50", "La hoja original muestra «2.50» sin unidad; una transcripción previa lo interpretó como 250 g."),
      g("CHEESE", "Queso", "500", 500),
      g("SUGAR_TRAIL", "Azúcar/arrastre", "500", 500),
      g("YEAST", "Levadura", "30 gr", 30),
      g("PRESERVATIVE", "Propinato", "5 gr", 5),
      g("ESSENCE", "Esencia", "20 gr", 20),
      g("SALT", "Sal", "30 gr", 30),
    ],
    operationalItems: [bag()],
    referenceYield: { quantity: 29, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["Confirmar la unidad de mantequilla «2.50».", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "PAN_DE_COCO",
    name: "Pan de coco",
    sourceName: "Pan caña",
    sourcePage: 7,
    batchLabel: "5 kilos",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "4.500", 4500),
      g("SUGAR", "Azúcar", "600", 600),
      g("BAKERY_FAT", "Mantequilla", "250", 250),
      kg("GUAVA_PASTE", "Bocadillo", "1 kl", 1),
      g("PRESERVATIVE", "Propinato", "5 gr", 5),
      g("YEAST", "Levadura", "30 gr", 30),
      g("SALT", "Sal", "30 gr", 30),
      kg("SUGAR_TRAIL", "Azúcar/arrastre", "1 kl", 1),
      g("RED_COLOR", "Color rojo", "30 gr", 30),
      g("ESSENCE", "Esencia", "30 gr", 30),
    ],
    operationalItems: [bag()],
    referenceYield: { quantity: 35, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["El índice de recetas lo nombra «Pan de coco», pero la hoja individual parece decir «Pan caña».", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "PANOCHITA",
    name: "Panochita",
    sourcePage: 8,
    batchLabel: "Media arroba (índice; hoja individual: «Medio»)",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "6.500 gr", 6500),
      g("SUGAR", "Azúcar", "1.500", 1500),
      g("GUAVA_PASTE", "Bocadillo", "500 gr", 500),
      g("BAKERY_FAT", "Grasa", "500 gr", 500),
      g("YEAST", "Levadura", "40 gr", 40),
      g("PRESERVATIVE", "Anti-mojo", "10 gr", 10),
      qualitative("ESSENCE", "Esencia", "Al gusto"),
      qualitative("SALT", "Sal", "Al gusto"),
    ],
    operationalItems: [bag()],
    referenceYield: { quantity: 38, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["La etiqueta de lote de la hoja individual solo dice «Medio»; el índice dice media arroba.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "GALLETA_PUNTO_ROJO",
    name: "Galleta punto rojo",
    sourcePage: 9,
    batchLabel: "Media arroba",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "6200", 6200),
      kg("SUGAR", "Azúcar", "3 kl", 3),
      g("SUGAR_TRAIL", "Azúcar/arrastre", "500 gr", 500),
      g("GUAVA_PASTE", "Bocadillo", "300 gr", 300),
      kg("BAKERY_FAT", "Mantequilla", "1 kl", 1),
      g("SALT", "Sal", "40 gr", 40),
      units("EGG", "Huevos", "2 huevos", 2),
      g("BAKING_POWDER", "Polvo/hornear", "180 gr", 180),
      g("COLOR", "Color", "10 gr", 10),
      unverified("WATER", "Agua", "1800 c", "La hoja original se lee «1800 c»; la unidad no es clara."),
      g("ESSENCE", "Esencia", "10 gr", 10),
    ],
    operationalItems: [bag()],
    referenceYield: { quantity: 24, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["No convertir el agua a ml hasta cotejar la unidad original.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "GALLETA_DE_LECHE",
    name: "Galleta de leche",
    sourcePage: 10,
    batchLabel: "Media arroba",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "6.200", 6200),
      kg("SUGAR", "Azúcar", "3 kl", 3),
      kg("BAKERY_FAT", "Mantequilla", "1 kl", 1),
      g("SALT", "Sal", "40 gr", 40),
      g("BAKING_POWDER", "Polvo/hornear", "180 gr", 180),
      unverified("WATER", "Agua", "2800", "La hoja parece mostrar 2800; el primer dígito está corregido y no se identifica unidad con certeza."),
      g("ESSENCE", "Esencia", "10 gr", 10),
      units("EGG", "Huevos", "2", 2),
    ],
    operationalItems: [bag("1 paquete")],
    referenceYield: { quantity: 24, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["Aunque el producto se llama «Galleta de leche», la fórmula transcrita no incluye leche; no agregarla sin confirmación.", "No convertir el agua a ml hasta confirmar la anotación original.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "GALLETA_DE_QUESO",
    name: "Galleta de queso",
    sourcePage: 11,
    batchLabel: "1 arroba",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "12.800", 12800),
      kg("SUGAR", "Azúcar", "6 kl", 6),
      kg("CHEESE", "Queso", "2 kl", 2),
      kg("SUGAR_TRAIL", "Azúcar/arrastre", "2 kl", 2),
      kg("BAKERY_FAT", "Mantequilla", "2 k", 2),
      g("SALT", "Sal", "80 gr", 80),
      g("BAKING_POWDER", "Polvo/hornear", "320 gr", 320),
      g("ESSENCE", "Esencia", "30 gr", 30),
      units("EGG", "Huevos", "4", 4),
      unverified("WATER", "Agua", "4.400", "La hoja original registra 4.400 sin unidad."),
    ],
    operationalItems: [bag()],
    referenceYield: { quantity: 50, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "needs-confirmation",
    notes: ["No asignar unidad al agua hasta cotejar la anotación original.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "ROSCON_500",
    name: "Roscón de 500",
    sourcePage: 12,
    batchLabel: "Media arroba",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "6500", 6500),
      g("SUGAR", "Azúcar", "1.400", 1400),
      g("BAKERY_FAT", "Mantequilla", "500 gr", 500),
      g("SALT", "Sal", "50 gr", 50),
      g("YEAST", "Levadura", "60 gr", 60),
      g("PRESERVATIVE", "Propinato", "20 gr", 20),
      g("GUAVA_PASTE", "Bocadillo", "600", 600),
      g("SUGAR_TRAIL", "Azúcar/arrastre", "500 gr", 500),
      g("ESSENCE", "Esencia", "20", 20),
    ],
    operationalItems: [tray("10", "La hoja original registra «Bandeja 10»; otra transcripción indica 20 unidades. Confirmar cantidad y si es bandeja reutilizable.")],
    referenceYield: { quantity: 20, unit: "boxes", note: "Rendimiento transcrito de las notas; confirmar junto con el significado de «500»." },
    sourceStatus: "needs-confirmation",
    notes: ["El significado de «500» en el nombre no está confirmado.", "La cantidad de bandejas presenta discrepancia entre la hoja original y una transcripción posterior.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "GUSANO",
    name: "Gusano",
    sourcePage: 13,
    batchLabel: "3 kilos",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "4.200", 4200),
      g("SUGAR", "Azúcar", "700 gr", 700),
      g("BAKERY_FAT", "Mantequilla", "300 gr", 300),
      g("SALT", "Sal", "30 gr", 30),
      g("YEAST", "Levadura", "30 gr", 30),
      g("PRESERVATIVE", "Propinato", "10 gr", 10),
      g("ESSENCE", "Esencia", "5 gr", 5),
      g("COLOR", "Color", "10 gr", 10),
      g("GUAVA_PASTE", "Bocadillo", "400 gr", 400),
      g("CHEESE", "Queso", "500 gr", 500),
      g("SUGAR_TRAIL", "Azúcar/arrastre", "400 gr", 400),
    ],
    operationalItems: [tray("18")],
    sourceStatus: "transcribed",
    notes: ["La bandeja es equipo reutilizable, no empaque ni ingrediente.", "No hay rendimiento comercial legible/confirmado en la transcripción.", "La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
  {
    code: "MINI",
    name: "Mini",
    sourcePage: 14,
    batchLabel: "3 kilos",
    ingredients: [
      g("WHEAT_FLOUR", "Harina", "4.200", 4200),
      g("SUGAR", "Azúcar", "800", 800),
      g("SALT", "Sal", "30", 30),
      g("BAKERY_FAT", "Mantequilla", "300", 300),
      g("YEAST", "Levadura", "30", 30),
      g("PRESERVATIVE", "Propinato", "10", 10),
    ],
    operationalItems: [bag("1 pk")],
    referenceYield: { quantity: 21, unit: "packages", note: "Rendimiento transcrito de las notas de producción." },
    sourceStatus: "transcribed",
    notes: ["La fórmula original no especifica el procedimiento."],
    enabled: false,
    costingStatus: "pending-market-validation",
  },
] as const;
