"use client";

export type ProductKind =
  | "unit"
  | "presentation"
  | "bulk"
  | "variant"
  | "variant_child";

export type SellableType = "product" | "presentation";

export type VariantAttributes = Record<string, string>;

export type MeasureUnitCode =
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

export const MEASURE_UNIT_CODES: readonly MeasureUnitCode[] = [
  "unit",
  "g",
  "kg",
  "lb",
  "oz",
  "ml",
  "l",
  "gal",
  "cm",
  "m",
] as const;

export interface ProductPresentation {
  id: string;
  name: string;
  description?: string | null;
  image_url?: string | null;
  sku?: string | null;
  barcode?: string | null;
  price: number;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  unit_factor: number;
  is_sellable?: boolean;
  is_active?: boolean;
}

export interface ProductBulkConfig {
  product_id?: string;
  measure_unit_code: MeasureUnitCode;
  quantity_step: number;
  min_quantity: number;
  stock_unit_factor: number;
  allows_fraction: boolean;
}

export interface SellableIdentity {
  sellable_id: string;
  sellable_type: SellableType;
  presentation_id: string | null;
}

export function normalizeProductKind(value: unknown): ProductKind {
  switch (value) {
    case "unit":
    case "presentation":
    case "bulk":
    case "variant":
    case "variant_child":
      return value;
    case "simple":
      return "unit";
    case "variant_parent":
      return "variant";
    default:
      return "unit";
  }
}

export function normalizeMeasureUnitCode(value: unknown): MeasureUnitCode {
  return MEASURE_UNIT_CODES.includes(value as MeasureUnitCode)
    ? (value as MeasureUnitCode)
    : "unit";
}

export function normalizeVariantAttributes(
  value: unknown,
): VariantAttributes {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).flatMap(([key, raw]) => {
      if (raw === null || raw === undefined) return [];
      return [[key, String(raw)]];
    }),
  );
}

export function normalizeProductPresentations(
  value: unknown,
): ProductPresentation[] {
  if (!Array.isArray(value)) return [];

  const normalized: ProductPresentation[] = [];

  for (const presentation of value) {
    if (!presentation || typeof presentation !== "object") continue;
    const record = presentation as Record<string, unknown>;
    const id = String(record.id ?? "");
    const name = String(record.name ?? "");
    const price = Number(record.price ?? 0);
    const unitFactor = Number(record.unit_factor ?? 1);

    if (!id || !name) continue;

    const secondary = record.secondary_price;
    const tertiary = record.tertiary_price;

    normalized.push({
      id,
      name,
      description:
        record.description !== null && record.description !== undefined
          ? String(record.description)
          : null,
      image_url:
        record.image_url !== null && record.image_url !== undefined
          ? String(record.image_url)
          : null,
      sku:
        record.sku !== null && record.sku !== undefined
          ? String(record.sku)
          : null,
      barcode:
        record.barcode !== null && record.barcode !== undefined
          ? String(record.barcode)
          : null,
      price: Number.isFinite(price) ? price : 0,
      secondary_price:
        secondary !== null && secondary !== undefined
          ? Number(secondary)
          : null,
      tertiary_price:
        tertiary !== null && tertiary !== undefined ? Number(tertiary) : null,
      unit_factor: Number.isFinite(unitFactor) && unitFactor > 0 ? unitFactor : 1,
      is_sellable:
        typeof record.is_sellable === "boolean" ? record.is_sellable : true,
      is_active:
        typeof record.is_active === "boolean" ? record.is_active : true,
    });
  }

  return normalized;
}

export function normalizeBulkConfig(value: unknown): ProductBulkConfig | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const record = value as Record<string, unknown>;
  const quantityStep = Number(record.quantity_step ?? 0.001);
  const minQuantity = Number(record.min_quantity ?? quantityStep ?? 0.001);
  const stockUnitFactor = Number(record.stock_unit_factor ?? 1);

  return {
    product_id:
      record.product_id !== null && record.product_id !== undefined
        ? String(record.product_id)
        : undefined,
    measure_unit_code: normalizeMeasureUnitCode(record.measure_unit_code),
    quantity_step:
      Number.isFinite(quantityStep) && quantityStep > 0 ? quantityStep : 0.001,
    min_quantity:
      Number.isFinite(minQuantity) && minQuantity > 0
        ? minQuantity
        : Number.isFinite(quantityStep) && quantityStep > 0
          ? quantityStep
          : 0.001,
    stock_unit_factor:
      Number.isFinite(stockUnitFactor) && stockUnitFactor > 0
        ? stockUnitFactor
        : 1,
    allows_fraction:
      typeof record.allows_fraction === "boolean"
        ? record.allows_fraction
        : true,
  };
}

export function buildSellableKey(input: SellableIdentity): string {
  if (input.sellable_type === "presentation" && input.presentation_id) {
    return `presentation:${input.presentation_id}`;
  }

  return `${input.sellable_type}:${input.sellable_id}`;
}
