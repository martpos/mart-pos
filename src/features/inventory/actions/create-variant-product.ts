"use server";

import { createServer } from "@/lib/supabase/server";
import {
  defaultCreateProductValues,
  toNullableNumber,
  toRequiredNumber,
  type CreateProductProps,
} from "./create-product.shared";

export async function createVariantProductAction(
  product: CreateProductProps = defaultCreateProductValues,
) {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("create_variant_product_secure", {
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
    p_variant_attributes: product.variant_attributes ?? {},
    p_children: (product.children ?? []).map((child) => ({
      name: child.name?.trim(),
      sku: child.sku ?? null,
      barcode: child.barcode ?? null,
      price: toNullableNumber(child.price) ?? 0,
      secondary_price: toNullableNumber(child.secondary_price),
      tertiary_price: toNullableNumber(child.tertiary_price),
      cost_price: toNullableNumber(child.cost_price),
      tax_code: child.tax_code ?? product.tax_code ?? null,
      tax_type: child.tax_type ?? product.tax_type ?? null,
      tax_rate_manual: toNullableNumber(
        child.tax_rate_manual ?? product.tax_rate_manual,
      ),
      has_expiration: child.has_expiration ?? false,
      is_visible_public:
        child.is_visible_public ?? product.is_visible_public ?? false,
      description: child.description ?? null,
      image_url: child.image_url ?? null,
      variant_attributes: child.variant_attributes ?? {},
    })),
  });

  return { data, error };
}
