"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";
import { cache } from "react";

interface SearchProductsPOS {
  id: string;
  name: string;
  sku: string;
  price: number;
  secondary_price: null;
  tertiary_price: null;
  cost_price: number;
  tax: number;
  barcode: string;
  image_url: string;
  category: null;
  on_hand: number;
  has_expiration: boolean;
  has_expired_stock: boolean;
}

export const searchProductsPOSAction = cache(
  async (
    store_id: string,
    environment: "sandbox" | "production",
    mode: "scan" | "search",
    search_value: string,
  ): Promise<{
    error: PostgrestError | null;
    data: SearchProductsPOS[] | null;
  }> => {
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
  },
);
