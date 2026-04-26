import type { CartItem } from "@features/pos";

export function getCartItemPricePrefix(item: CartItem) {
  if (item.sellable_type === "presentation") {
    const factor = item.unit_factor > 0 ? item.unit_factor : 1;
    return `x ${factor}`;
  }

  if (item.product_kind === "bulk") {
    const unitLabel = item.sale_unit_label?.trim() || item.inventory_unit_label?.trim();
    if (!unitLabel) return null;
    return `${unitLabel} x`;
  }

  return null;
}
