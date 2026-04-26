import type { SellableProduct } from "@features/inventory";

function getMatchedPresentation(product: SellableProduct) {
  if (product.sellable_type !== "presentation" || !product.presentation_id) {
    return null;
  }

  return (
    product.presentations.find(
      (presentation) => presentation.id === product.presentation_id,
    ) ?? null
  );
}

function formatUnitFactor(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "1";
  return Number.isInteger(value) ? String(value) : String(value);
}

export function getSellableBaseName(product: SellableProduct) {
  const presentation = getMatchedPresentation(product);
  if (!presentation) return product.name;

  return presentation.name?.trim() || product.name;
}

export function getSellableCartName(product: SellableProduct) {
  const baseName = getSellableBaseName(product).trim();

  if (product.sellable_type !== "presentation") {
    return baseName;
  }

  const parentName = product.parent_product_name?.trim() || product.name?.trim();
  if (!parentName || parentName === baseName) {
    return baseName;
  }

  return `${parentName} (${baseName})`;
}

export function getProductCardDisplayName(product: SellableProduct) {
  const presentation = getMatchedPresentation(product);
  if (!presentation) return product.name;

  const presentationName = getSellableBaseName(product);
  return `${presentationName} x ${formatUnitFactor(product.unit_factor)}`;
}

export function getProductCardSubtitle(product: SellableProduct) {
  if (product.sellable_type !== "presentation") {
    return null;
  }

  const parentName = product.parent_product_name?.trim();
  if (parentName) return parentName;

  const presentation = getMatchedPresentation(product);
  if (presentation && presentation.name !== product.name) {
    return product.name.trim() || null;
  }

  return null;
}

export function getProductCardMetaLabel(
  product: SellableProduct,
  fallback: string,
) {
  if (product.sellable_type === "presentation") {
    return "";
  }

  if (product.product_kind === "bulk") {
    return product.sale_unit_label?.trim() || fallback;
  }

  return product.barcode?.trim() || product.sku?.trim() || fallback;
}
