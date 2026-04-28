export interface SaleItemQuantityLike {
  quantity?: number | string | null;
  qty?: number | string | null;
  measure_unit_code?: string | null;
  sale_unit_label?: string | null;
  product_kind?: string | null;
}

function toNumeric(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return 0;
    const normalized = trimmed.replace(/,/g, "");
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatNumericQuantity(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(3).replace(/\.?0+$/, "");
}

export function isBulkSaleItem(item: SaleItemQuantityLike) {
  const productKind = String(item.product_kind ?? "").trim().toLowerCase();
  const measureUnitCode = String(item.measure_unit_code ?? "").trim().toLowerCase();
  return productKind === "bulk" || (measureUnitCode !== "" && measureUnitCode !== "unit");
}

export function getSaleItemQuantityValue(item: SaleItemQuantityLike) {
  return toNumeric(item.quantity ?? item.qty ?? 0);
}

export function formatSaleItemQuantity(item: SaleItemQuantityLike) {
  const quantity = formatNumericQuantity(getSaleItemQuantityValue(item));
  if (!isBulkSaleItem(item)) return quantity;

  const measureUnitCode = String(item.measure_unit_code ?? "").trim();
  if (!measureUnitCode || measureUnitCode.toLowerCase() === "unit") return quantity;
  return `${quantity} ${measureUnitCode}`;
}

export function getSaleItemQuantityTooltip(item: SaleItemQuantityLike) {
  const label = String(item.sale_unit_label ?? "").trim();
  if (!label) return undefined;

  if (label.toLowerCase() === String(item.measure_unit_code ?? "").trim().toLowerCase()) {
    return undefined;
  }

  return label;
}

export function countSaleItemsQuantity(items: SaleItemQuantityLike[]) {
  return items.reduce((acc, item) => {
    if (isBulkSaleItem(item)) return acc + 1;
    return acc + getSaleItemQuantityValue(item);
  }, 0);
}
