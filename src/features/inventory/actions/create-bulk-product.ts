"use server";

import { createServer } from "@/lib/supabase/server";
import {
  defaultCreateProductValues,
  toNullableNumber,
  toRequiredNumber,
  type CreateProductProps,
} from "./create-product.shared";

export async function createBulkProductAction(
  product: CreateProductProps = defaultCreateProductValues,
) {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("create_bulk_product_secure", {
    p_store_id: product.store_id,
    p_employee_id: product.employee_id,
    p_environment: product.environment ?? "sandbox",
    p_name: product.name,
    p_sku: product.sku ?? null,
    p_price: toRequiredNumber(product.price),
    p_secondary_price: toNullableNumber(product.price2),
    p_tertiary_price: toNullableNumber(product.price3),
    p_cost_price: toNullableNumber(product.cost_price),
    p_tax_code: product.tax_code,
    p_tax_type: product.tax_type,
    p_category_id: product.category_id ?? null,
    p_barcode: product.barcode ?? null,
    p_has_expiration: product.has_expiration ?? false,
    p_tax_rate_manual: toNullableNumber(product.tax_rate_manual),
    p_is_visible_public: product.is_visible_public ?? false,
    p_description: product.description ?? null,
    p_image_url: product.image_url ?? null,
    p_inventory_unit_label: product.inventory_unit_label ?? null,
    p_measure_unit_code: product.measure_unit_code ?? "unit",
    p_quantity_step: toNullableNumber(product.quantity_step) ?? 0.001,
    p_min_quantity:
      toNullableNumber(product.min_quantity) ??
      toNullableNumber(product.quantity_step) ??
      0.001,
    p_stock_unit_factor: toNullableNumber(product.stock_unit_factor) ?? 1,
    p_allows_fraction: product.allows_fraction ?? true,
  });

  return { data, error };
}
