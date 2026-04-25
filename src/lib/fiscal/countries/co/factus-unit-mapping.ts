type MartMeasureUnitCode =
  | "unit"
  | "g"
  | "kg"
  | "lb"
  | "oz"
  | "ml"
  | "l"
  | "gal"
  | "cm"
  | "m";

type FactusUnitMapping = {
  factusUnitMeasureCode: string;
  factusUnitMeasureId: number;
  quantityFactor: number;
  priceFactor: number;
};

export type SupportedFactusUnit = {
  martMeasureUnitCode: MartMeasureUnitCode;
  factusCode: string;
  factusUnitMeasureId: number;
  factusName: string;
};

type FactusPayloadItemLike = {
  quantity: number;
  price: number;
  measure_unit_code?: string | null;
};

// Factus Colombia V1 unit_measure_id = 1-based position in the codesmeasures.json catalog.
const FACTUS_UNIT_MAPPINGS: Record<MartMeasureUnitCode, FactusUnitMapping> = {
  unit: {
    factusUnitMeasureCode: "94",
    factusUnitMeasureId: 70,
    quantityFactor: 1,
    priceFactor: 1,
  },
  g: {
    factusUnitMeasureCode: "KGM",
    factusUnitMeasureId: 414,
    quantityFactor: 1 / 1000,
    priceFactor: 1000,
  },
  kg: {
    factusUnitMeasureCode: "KGM",
    factusUnitMeasureId: 414,
    quantityFactor: 1,
    priceFactor: 1,
  },
  lb: {
    factusUnitMeasureCode: "LBR",
    factusUnitMeasureId: 449,
    quantityFactor: 1,
    priceFactor: 1,
  },
  oz: {
    factusUnitMeasureCode: "ONZ",
    factusUnitMeasureId: 554,
    quantityFactor: 1,
    priceFactor: 1,
  },
  ml: {
    factusUnitMeasureCode: "LTR",
    factusUnitMeasureId: 468,
    quantityFactor: 1 / 1000,
    priceFactor: 1000,
  },
  l: {
    factusUnitMeasureCode: "LTR",
    factusUnitMeasureId: 468,
    quantityFactor: 1,
    priceFactor: 1,
  },
  gal: {
    factusUnitMeasureCode: "GLL",
    factusUnitMeasureId: 874,
    quantityFactor: 1,
    priceFactor: 1,
  },
  cm: {
    factusUnitMeasureCode: "MTR",
    factusUnitMeasureId: 512,
    quantityFactor: 1 / 100,
    priceFactor: 100,
  },
  m: {
    factusUnitMeasureCode: "MTR",
    factusUnitMeasureId: 512,
    quantityFactor: 1,
    priceFactor: 1,
  },
};

export const SUPPORTED_FACTUS_UNITS: readonly SupportedFactusUnit[] = [
  { martMeasureUnitCode: "unit", factusCode: "94",  factusUnitMeasureId: 70,  factusName: "unidad" },
  { martMeasureUnitCode: "g",    factusCode: "KGM", factusUnitMeasureId: 414, factusName: "kilogramo" },
  { martMeasureUnitCode: "kg",   factusCode: "KGM", factusUnitMeasureId: 414, factusName: "kilogramo" },
  { martMeasureUnitCode: "lb",   factusCode: "LBR", factusUnitMeasureId: 449, factusName: "libra" },
  { martMeasureUnitCode: "oz",   factusCode: "ONZ", factusUnitMeasureId: 554, factusName: "onza" },
  { martMeasureUnitCode: "ml",   factusCode: "LTR", factusUnitMeasureId: 468, factusName: "litro" },
  { martMeasureUnitCode: "l",    factusCode: "LTR", factusUnitMeasureId: 468, factusName: "litro" },
  { martMeasureUnitCode: "gal",  factusCode: "GLL", factusUnitMeasureId: 874, factusName: "galón" },
  { martMeasureUnitCode: "cm",   factusCode: "MTR", factusUnitMeasureId: 512, factusName: "metro" },
  { martMeasureUnitCode: "m",    factusCode: "MTR", factusUnitMeasureId: 512, factusName: "metro" },
] as const;

function roundFactusDecimal(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Number(value.toFixed(2));
}

export function getFactusUnitMapping(
  measureUnitCode: string | null | undefined,
): FactusUnitMapping | null {
  if (!measureUnitCode) return null;
  return FACTUS_UNIT_MAPPINGS[measureUnitCode as MartMeasureUnitCode] ?? null;
}

export function getFactusUnitCodeForMeasureUnit(
  measureUnitCode: string | null | undefined,
): string | null {
  return getFactusUnitMapping(measureUnitCode)?.factusUnitMeasureCode ?? null;
}

/** Resolves the Factus integer unit_measure_id from a Mart measure_unit_code, with fallback. */
export function getFactusUnitMeasureId(
  measureUnitCode: string | null | undefined,
  fallback = 70,
): number {
  return getFactusUnitMapping(measureUnitCode)?.factusUnitMeasureId ?? fallback;
}

export function normalizeFactusItemUnits<TItem extends FactusPayloadItemLike>(
  item: TItem,
): TItem & { unit_measure_code?: string; unit_measure_id?: number } {
  const martMeasureUnitCode = item.measure_unit_code;
  const mapping = getFactusUnitMapping(martMeasureUnitCode);

  if (!mapping) {
    return { ...item };
  }

  return {
    ...item,
    quantity: roundFactusDecimal(Number(item.quantity ?? 0) * mapping.quantityFactor),
    price: roundFactusDecimal(Number(item.price ?? 0) * mapping.priceFactor),
    unit_measure_code: mapping.factusUnitMeasureCode,
    unit_measure_id: mapping.factusUnitMeasureId,
  };
}

export function normalizeFactusPayloadUnits<
  TPayload extends {
    items: FactusPayloadItemLike[];
  },
>(payload: TPayload): TPayload {
  return {
    ...payload,
    items: payload.items.map((item) => normalizeFactusItemUnits(item)),
  };
}
