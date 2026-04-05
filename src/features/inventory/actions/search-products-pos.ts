"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

interface SearchProductsPOS {
  id: string;
  environment: "sandbox" | "production";
  name: string;
  sku: string | null;
  price: number;
  secondary_price: number | null;
  tertiary_price: number | null;
  cost_price: number | null;
  tax: number;
  barcode: string | null;
  image_url: string | null;
  category: string | null;
  on_hand: number;
  has_expiration: boolean;
  has_expired_stock: boolean;
  is_deleted: boolean;
  is_visible_public: boolean;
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
