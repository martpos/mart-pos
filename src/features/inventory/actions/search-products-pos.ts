"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";
import type {
  ProductBulkConfig,
  ProductKind,
  ProductPresentation,
  SellableType,
  VariantAttributes,
} from "../lib/product-types";

export interface SearchProductsPOS {
  id: string;
  environment: "sandbox" | "production";
  name: string;
  sku: string | null;
  price: number;
  secondary_price: number | null;
  tertiary_price: number | null;
  cost_price: number | null;
  tax: number;
  tax_rate?: number | null;
  tax_code?: string | null;
  tax_type?: "vat" | "exempt" | "excluded" | null;
  barcode: string | null;
  image_url: string | null;
  category: string | null;
  category_id?: string | null;
  status?: string;
  on_hand: number;
  has_expiration: boolean;
  has_expired_stock: boolean;
  is_deleted: boolean;
  is_visible_public: boolean;
  product_kind: ProductKind;
  parent_product_id: string | null;
  parent_product_name?: string | null;
  variant_attributes: VariantAttributes;
  is_sellable: boolean;
  tracks_inventory: boolean;
  inventory_unit_label: string;
  presentations: ProductPresentation[];
  bulk_config: ProductBulkConfig | null;
  variant_count: number;
  sellable_id: string;
  sellable_type: SellableType;
  presentation_id: string | null;
  sale_unit_label: string;
  unit_factor: number;
  created_at?: string;
  updated_at?: string;
  total_count?: number;
}

export async function searchProductsPOSAction(
  store_id: string,
  environment: "sandbox" | "production",
  mode: "scan" | "search",
  search_value: string,
): Promise<{
  error: PostgrestError | null;
  data: SearchProductsPOS[] | null;
}> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("search_products", {
      p_store_id: store_id,
      p_environment: environment,
      p_term: search_value,
      p_mode: mode,
    });

    return { error, data: data || [] };
  } catch (error: any) {
    return {
      error,
      data: null,
    };
  }
}
