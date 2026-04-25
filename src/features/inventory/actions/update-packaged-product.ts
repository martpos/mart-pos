"use server";

import { createServer } from "@/lib/supabase/server";

export interface PresentationInput {
  id?: string;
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

export interface UpdatePackagedProductProps {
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
  inventory_unit_label?: string;
  description?: string | null;
  image_url?: string | null;
  presentations: PresentationInput[];
  presentations_to_delete?: string[];
}

export const updatePackagedProductAction = async (
  props: UpdatePackagedProductProps,
) => {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("update_packaged_product_secure", {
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
    p_inventory_unit_label: props.inventory_unit_label ?? "unit",
    p_description: props.description ?? null,
    p_image_url: props.image_url ?? null,
    p_presentations: props.presentations.map((p) => ({
      ...(p.id ? { id: p.id } : {}),
      name: p.name,
      description: p.description ?? null,
      image_url: p.image_url ?? null,
      sku: p.sku ?? null,
      barcode: p.barcode ?? null,
      price: p.price,
      secondary_price: p.secondary_price ?? null,
      tertiary_price: p.tertiary_price ?? null,
      unit_factor: p.unit_factor,
      is_sellable: p.is_sellable ?? true,
      is_active: p.is_active ?? true,
    })),
    p_presentations_to_delete: props.presentations_to_delete ?? [],
  });

  return { data, error };
};
