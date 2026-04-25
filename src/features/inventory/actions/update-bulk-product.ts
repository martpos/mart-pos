"use server";

import { createServer } from "@/lib/supabase/server";
import type { MeasureUnitCode } from "../lib/product-types";

export interface UpdateBulkProductProps {
  product_id: string;
  employee_id: string;
  name: string;
  sku?: string | null;
  category_id?: string | null;
  price: number;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  cost_price?: number | null;
  barcode?: string | null;
  tax_code?: string | null;
  tax_type?: string | null;
  tax_rate_manual?: number | null;
  inventory_unit_label: string;
  description?: string | null;
  image_url?: string | null;
  measure_unit_code?: MeasureUnitCode | null;
  quantity_step: number;
  min_quantity: number;
  stock_unit_factor?: number;
  allows_fraction: boolean;
}

export const updateBulkProductAction = async (
  props: UpdateBulkProductProps,
) => {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("update_bulk_product_secure", {
    p_product_id: props.product_id,
    p_employee_id: props.employee_id,
    p_name: props.name,
    p_sku: props.sku ?? null,
    p_category_id: props.category_id ?? null,
    p_price: props.price,
    p_secondary_price: props.secondary_price ?? null,
    p_tertiary_price: props.tertiary_price ?? null,
    p_cost_price: props.cost_price ?? null,
    p_barcode: props.barcode ?? null,
    p_tax_code: props.tax_code ?? null,
    p_tax_type: props.tax_type ?? null,
    p_tax_rate_manual: props.tax_rate_manual ?? null,
    p_inventory_unit_label: props.inventory_unit_label,
    p_description: props.description ?? null,
    p_image_url: props.image_url ?? null,
    p_measure_unit_code: props.measure_unit_code ?? null,
    p_quantity_step: props.quantity_step,
    p_min_quantity: props.min_quantity,
    p_stock_unit_factor: props.stock_unit_factor ?? 1,
    p_allows_fraction: props.allows_fraction,
  });

  return { data, error };
};
