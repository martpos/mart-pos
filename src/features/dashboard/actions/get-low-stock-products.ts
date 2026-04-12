"use server";

import { createServer } from "@/lib/supabase/server";

export interface LowStockProductRow {
  product_id: string;
  product_name: string;
  sku: string | null;
  on_hand: number;
  threshold: number;
}

export async function getLowStockProducts(
  store_id: string,
  environment: "sandbox" | "production",
  employee_id: string,
  threshold = 10,
) {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_low_stock_products", {
    p_store_id: store_id,
    p_environment: environment,
    p_employee_id: employee_id,
    p_threshold: threshold,
  });

  if (error) {
    return {
      error,
      data: null,
    };
  }

  return {
    error: null,
    data: (data || []) as LowStockProductRow[],
  };
}
