"use server";

import { createServer } from "@/lib/supabase/server";
import type { VariantAttributes } from "../lib/product-types";

export interface VariantChildInput {
  id?: string;
  is_deleted?: boolean | null;
  name?: string;
  description?: string | null;
  image_url?: string | null;
  sku?: string | null;
  barcode?: string | null;
  price?: number | null;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  cost_price?: number | null;
  variant_attributes?: VariantAttributes;
  has_expiration?: boolean | null;
  tax_rate_manual?: number | null;
  is_visible_public?: boolean | null;
}

export interface UpdateVariantProductProps {
  product_id: string;
  employee_id: string;
  name?: string | null;
  sku?: string | null;
  category_id?: string | null;
  price?: number | null;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  cost_price?: number | null;
  barcode?: string | null;
  tax_code?: string | null;
  tax_type?: string | null;
  tax_rate_manual?: number | null;
  inventory_unit_label?: string | null;
  description?: string | null;
  image_url?: string | null;
  variant_attributes?: VariantAttributes;
  children?: VariantChildInput[];
  children_to_delete?: string[];
}

export const updateVariantProductAction = async (
  props: UpdateVariantProductProps,
) => {
  const supabase = await createServer();

  const rpcArgs: Record<string, unknown> = {
    p_product_id: props.product_id,
    p_employee_id: props.employee_id,
  };

  if (props.name !== undefined) rpcArgs.p_name = props.name;
  if (props.sku !== undefined) rpcArgs.p_sku = props.sku;
  if (props.category_id !== undefined) rpcArgs.p_category_id = props.category_id;
  if (props.price !== undefined) rpcArgs.p_price = props.price;
  if (props.secondary_price !== undefined) {
    rpcArgs.p_secondary_price = props.secondary_price;
  }
  if (props.tertiary_price !== undefined) {
    rpcArgs.p_tertiary_price = props.tertiary_price;
  }
  if (props.cost_price !== undefined) rpcArgs.p_cost_price = props.cost_price;
  if (props.barcode !== undefined) rpcArgs.p_barcode = props.barcode;
  if (props.tax_code !== undefined) rpcArgs.p_tax_code = props.tax_code;
  if (props.tax_type !== undefined) rpcArgs.p_tax_type = props.tax_type;
  if (props.tax_rate_manual !== undefined) {
    rpcArgs.p_tax_rate_manual = props.tax_rate_manual;
  }
  if (props.inventory_unit_label !== undefined) {
    rpcArgs.p_inventory_unit_label = props.inventory_unit_label;
  }
  if (props.description !== undefined) rpcArgs.p_description = props.description;
  if (props.image_url !== undefined) rpcArgs.p_image_url = props.image_url;
  if (props.variant_attributes !== undefined) {
    rpcArgs.p_variant_attributes = props.variant_attributes;
  }
  if (props.children !== undefined) {
    rpcArgs.p_children = props.children.map((child) => {
      const payload: Record<string, unknown> = {};

      if (child.id !== undefined) payload.id = child.id;
      if (child.is_deleted !== undefined && child.is_deleted !== null) {
        payload.is_deleted = child.is_deleted;
      }
      if (child.name !== undefined) payload.name = child.name;
      if (child.description !== undefined) payload.description = child.description;
      if (child.image_url !== undefined) payload.image_url = child.image_url;
      if (child.sku !== undefined) payload.sku = child.sku;
      if (child.barcode !== undefined) payload.barcode = child.barcode;
      if (child.price !== undefined) payload.price = child.price;
      if (child.secondary_price !== undefined) {
        payload.secondary_price = child.secondary_price;
      }
      if (child.tertiary_price !== undefined) {
        payload.tertiary_price = child.tertiary_price;
      }
      if (child.cost_price !== undefined) payload.cost_price = child.cost_price;
      if (child.variant_attributes !== undefined) {
        payload.variant_attributes = child.variant_attributes;
      }
      if (child.has_expiration !== undefined) {
        payload.has_expiration = child.has_expiration;
      }
      if (child.tax_rate_manual !== undefined) {
        payload.tax_rate_manual = child.tax_rate_manual;
      }
      if (child.is_visible_public !== undefined) {
        payload.is_visible_public = child.is_visible_public;
      }

      return payload;
    });
  }
  if (props.children_to_delete !== undefined) {
    rpcArgs.p_children_to_delete = props.children_to_delete;
  }

  const { data, error } = await supabase.rpc(
    "update_variant_product_secure",
    rpcArgs,
  );

  return { data, error };
};
