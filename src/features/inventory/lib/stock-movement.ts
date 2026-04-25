import type { POSRole } from "@features/pos/lib/pos-role-access";
import type {
  MeasureUnitCode,
  ProductBulkConfig,
  ProductKind,
} from "./product-types";

export const MAX_STOCK_QTY_VALUE = 999_999_999;
export const MAX_STOCK_QTY_DECIMALS = 3;
export const CASHIER_STOCK_IN_LIMIT = 10;

export type StockMovementScope =
  | "unit"
  | "presentation_base"
  | "bulk_base"
  | "variant_parent"
  | "variant_child";

export interface StockMovementProductLike {
  id: string;
  name: string;
  product_kind: ProductKind;
  tracks_inventory: boolean;
  inventory_unit_label: string;
  parent_product_name?: string | null;
  bulk_config: ProductBulkConfig | null;
}

export interface StockMovementTarget {
  productId: string;
  productName: string;
  scope: StockMovementScope;
  unitLabel: string;
  measureUnitCode: MeasureUnitCode;
  helperKind:
    | "default"
    | "presentation"
    | "bulk"
    | "variant_parent"
    | "variant_child";
  stockUnitFactor: number;
  quantityStep: number;
}

export function getStockUnitLabel(
  product: Pick<
    StockMovementProductLike,
    "inventory_unit_label" | "bulk_config"
  >,
): string {
  const inventoryUnitLabel = String(product.inventory_unit_label ?? "").trim();
  if (inventoryUnitLabel) return inventoryUnitLabel;

  const measureUnitCode = String(
    product.bulk_config?.measure_unit_code ?? "",
  ).trim();
  return measureUnitCode || "unidad";
}

export function getStockMeasureUnitCode(
  product: Pick<StockMovementProductLike, "bulk_config">,
): MeasureUnitCode {
  const value = product.bulk_config?.measure_unit_code;
  switch (value) {
    case "unit":
    case "g":
    case "kg":
    case "lb":
    case "oz":
    case "ml":
    case "l":
    case "gal":
    case "cm":
    case "m":
      return value;
    default:
      return "unit";
  }
}

export function resolveStockMovementTarget(
  product: StockMovementProductLike,
): StockMovementTarget {
  const unitLabel = getStockUnitLabel(product);
  const measureUnitCode = getStockMeasureUnitCode(product);
  const stockUnitFactor = Number(product.bulk_config?.stock_unit_factor ?? 1);

  switch (product.product_kind) {
    case "presentation":
      return {
        productId: product.id,
        productName: product.name,
        scope: "presentation_base",
        unitLabel,
        measureUnitCode,
        helperKind: "presentation",
        stockUnitFactor:
          Number.isFinite(stockUnitFactor) && stockUnitFactor > 0
            ? stockUnitFactor
            : 1,
        quantityStep: 1,
      };
    case "bulk":
      return {
        productId: product.id,
        productName: product.name,
        scope: "bulk_base",
        unitLabel,
        measureUnitCode,
        helperKind: "bulk",
        stockUnitFactor:
          Number.isFinite(stockUnitFactor) && stockUnitFactor > 0
            ? stockUnitFactor
            : 1,
        quantityStep:
          Number.isFinite(Number(product.bulk_config?.quantity_step)) &&
          Number(product.bulk_config?.quantity_step) > 0
            ? Number(product.bulk_config?.quantity_step)
            : 1,
      };
    case "variant":
      return {
        productId: product.id,
        productName: product.name,
        scope: "variant_parent",
        unitLabel,
        measureUnitCode,
        helperKind: "variant_parent",
        stockUnitFactor: 1,
        quantityStep: 1,
      };
    case "variant_child":
      return {
        productId: product.id,
        productName: product.name,
        scope: "variant_child",
        unitLabel,
        measureUnitCode,
        helperKind: "variant_child",
        stockUnitFactor: 1,
        quantityStep: 1,
      };
    case "unit":
    default:
      return {
        productId: product.id,
        productName: product.name,
        scope: "unit",
        unitLabel,
        measureUnitCode,
        helperKind: "default",
        stockUnitFactor: 1,
        quantityStep: 1,
      };
  }
}

export function getStockQuantityStepDecimals(quantityStep: number): number {
  const normalizedStep = normalizeStockQuantity(quantityStep);
  if (!Number.isFinite(normalizedStep) || normalizedStep <= 0) return 0;

  const text = normalizedStep
    .toFixed(MAX_STOCK_QTY_DECIMALS)
    .replace(/0+$/, "")
    .replace(/\.$/, "");

  const [, decimals = ""] = text.split(".");
  return Math.min(decimals.length, MAX_STOCK_QTY_DECIMALS);
}

export function parseStockQuantityInput(
  rawValue: string,
  options?: {
    quantityStep?: number;
    allowScaledIntegerShortcut?: boolean;
    measureUnitCode?: MeasureUnitCode;
    decimalSeparator?: string;
    thousandSeparator?: string;
    explicitDecimal?: boolean;
  },
): number | null {
  const text = String(rawValue ?? "")
    .trim()
    .replace(/\s+/g, "");
  if (!text) return null;

  const quantityStep = Number(options?.quantityStep ?? 1);
  const measureUnitCode = options?.measureUnitCode ?? "unit";

  if (measureUnitCode === "unit") {
    const digitsOnly = text.replace(/\D/g, "");
    if (!digitsOnly) return null;

    const parsedInteger = Number(digitsOnly);
    if (!Number.isFinite(parsedInteger)) return null;
    return normalizeStockQuantity(parsedInteger);
  }

  const implicitDecimals =
    getImplicitDecimalDigitsForMeasureUnit(measureUnitCode);
  if (!options?.explicitDecimal && implicitDecimals > 0) {
    const digitsOnly = text.replace(/\D/g, "");
    if (!digitsOnly) return null;

    let normalized = digitsOnly;
    if (digitsOnly.length > implicitDecimals) {
      const splitIndex = digitsOnly.length - implicitDecimals;
      normalized = `${digitsOnly.slice(0, splitIndex)}.${digitsOnly.slice(splitIndex)}`;
    }

    const parsedImplicit = Number(normalized);
    if (!Number.isFinite(parsedImplicit)) return null;
    return normalizeStockQuantity(parsedImplicit);
  }

  const thousandSeparator = options?.thousandSeparator ?? ".";
  const decimalSeparator = options?.decimalSeparator ?? ",";

  if (shouldTreatInputAsGroupedInteger(text, quantityStep)) {
    const digitsOnly = text.replace(/\D/g, "");
    if (!digitsOnly) return null;

    const parsedGroupedInteger = Number(digitsOnly);
    if (!Number.isFinite(parsedGroupedInteger)) return null;
    return normalizeStockQuantity(parsedGroupedInteger);
  }

  const withoutThousands =
    thousandSeparator && thousandSeparator !== decimalSeparator
      ? text.split(thousandSeparator).join("")
      : text;

  const normalized = withoutThousands.replace(decimalSeparator, ".");
  if (!/^\d*\.?\d*$/.test(normalized)) return null;
  if (normalized === "." || normalized === "") return null;

  const parsed = Number(normalized);

  if (!Number.isFinite(parsed)) return null;
  return normalizeStockQuantity(parsed);
}

export function formatStockQuantityInput(
  rawValue: string,
  options?: {
    decimalSeparator?: string;
    thousandSeparator?: string;
    maxDecimals?: number;
    measureUnitCode?: MeasureUnitCode;
    explicitDecimal?: boolean;
  },
): string {
  const text = String(rawValue ?? "").replace(/\s+/g, "");
  if (!text) return "";

  const decimalSeparator = options?.decimalSeparator ?? ",";
  const thousandSeparator = options?.thousandSeparator ?? ".";
  const maxDecimals = options?.maxDecimals ?? MAX_STOCK_QTY_DECIMALS;
  const quantityStep = 1;
  const measureUnitCode = options?.measureUnitCode ?? "unit";

  if (measureUnitCode === "unit") {
    const digitsOnly = text.replace(/\D/g, "");
    if (!digitsOnly) return "";

    const normalizedInteger = digitsOnly.replace(/^0+(?=\d)/, "");
    return (normalizedInteger || "0").replace(
      /\B(?=(\d{3})+(?!\d))/g,
      thousandSeparator,
    );
  }

  const implicitDecimals =
    getImplicitDecimalDigitsForMeasureUnit(measureUnitCode);

  if (!options?.explicitDecimal && implicitDecimals > 0) {
    const digitsOnly = text.replace(/\D/g, "");
    if (!digitsOnly) return "";

    let integerPart = digitsOnly;
    let decimalPart = "";

    if (digitsOnly.length > implicitDecimals) {
      const splitIndex = digitsOnly.length - implicitDecimals;
      integerPart = digitsOnly.slice(0, splitIndex);
      decimalPart = digitsOnly.slice(splitIndex, splitIndex + implicitDecimals);
    }

    const normalizedInteger = integerPart.replace(/^0+(?=\d)/, "");
    const groupedInteger = (normalizedInteger || "0").replace(
      /\B(?=(\d{3})+(?!\d))/g,
      thousandSeparator,
    );

    if (decimalPart) {
      return `${groupedInteger}${decimalSeparator}${decimalPart}`;
    }

    return normalizedInteger || digitsOnly;
  }

  const sanitized = text.replace(/[^\d.,]/g, "");
  if (!sanitized) return "";

  if (shouldTreatInputAsGroupedInteger(sanitized, quantityStep)) {
    const digitsOnly = sanitized.replace(/\D/g, "");
    const normalizedInteger = digitsOnly.replace(/^0+(?=\d)/, "");
    return (normalizedInteger || "0").replace(
      /\B(?=(\d{3})+(?!\d))/g,
      thousandSeparator,
    );
  }

  const lastComma = sanitized.lastIndexOf(",");
  const lastDot = sanitized.lastIndexOf(".");
  const decimalIndex = Math.max(lastComma, lastDot);

  let integerPart =
    decimalIndex >= 0 ? sanitized.slice(0, decimalIndex) : sanitized;
  let decimalPart = decimalIndex >= 0 ? sanitized.slice(decimalIndex + 1) : "";
  const hasTrailingDecimal = decimalIndex === sanitized.length - 1;

  integerPart = integerPart.replace(/[^\d]/g, "");
  decimalPart = decimalPart.replace(/[^\d]/g, "").slice(0, maxDecimals);

  if (!integerPart && (decimalPart || hasTrailingDecimal)) {
    integerPart = "0";
  }

  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, "");
  const groupedInteger = normalizedInteger.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    thousandSeparator,
  );

  if (hasTrailingDecimal) {
    return `${groupedInteger || "0"}${decimalSeparator}`;
  }

  if (decimalPart) {
    return `${groupedInteger || "0"}${decimalSeparator}${decimalPart}`;
  }

  return groupedInteger;
}

function shouldTreatInputAsGroupedInteger(
  value: string,
  quantityStep: number,
): boolean {
  if (!Number.isFinite(quantityStep) || quantityStep < 1) return false;

  const text = String(value ?? "").trim();
  if (!text || !/[.,]/.test(text)) return false;
  if (text.includes(".") && text.includes(",")) return false;

  const separator = text.includes(",") ? "," : ".";
  const parts = text.split(separator);
  if (parts.length < 2) return false;
  if (parts.some((part) => !/^\d+$/.test(part))) return false;
  if (parts[0].length < 1 || parts[0].length > 3) return false;

  return parts.slice(1).every((part) => part.length === 3);
}

export function getStockQuantityInputExample(
  measureUnitCode: MeasureUnitCode,
): string {
  switch (measureUnitCode) {
    case "kg":
    case "lb":
    case "oz":
    case "l":
    case "gal":
    case "m":
      return "3.5";
    case "g":
    case "ml":
      return "350";
    case "cm":
      return "9";
    case "unit":
    default:
      return "2";
  }
}

export function getImplicitDecimalDigitsForMeasureUnit(
  measureUnitCode: MeasureUnitCode,
): number {
  switch (measureUnitCode) {
    case "kg":
    case "lb":
    case "oz":
    case "l":
    case "gal":
      return 1;
    case "m":
      return 2;
    case "unit":
    case "g":
    case "ml":
    case "cm":
    default:
      return 0;
  }
}

export function normalizeStockQuantity(value: number): number {
  return Number(Number(value).toFixed(MAX_STOCK_QTY_DECIMALS));
}

export function hasValidStockQuantityPrecision(value: number): boolean {
  if (!Number.isFinite(value)) return false;

  const text = String(value);
  const [, decimals = ""] = text.split(".");
  return decimals.length <= MAX_STOCK_QTY_DECIMALS;
}

export function isValidStockQuantity(value: number): boolean {
  return (
    Number.isFinite(value) &&
    value > 0 &&
    value <= MAX_STOCK_QTY_VALUE &&
    hasValidStockQuantityPrecision(value)
  );
}

export function getMaxStockInQtyForRole(role: POSRole): number {
  return role === "cashier" ? CASHIER_STOCK_IN_LIMIT : MAX_STOCK_QTY_VALUE;
}

export function formatStockQuantity(value: number, locale = "es-CO"): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: MAX_STOCK_QTY_DECIMALS,
  }).format(value);
}
