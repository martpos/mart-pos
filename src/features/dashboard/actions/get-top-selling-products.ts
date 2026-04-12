"use server";

import { createServer } from "@/lib/supabase/server";

export interface TopSellingProductRow {
  rank: number;
  product_id: string;
  product_name: string;
  sku: string | null;
  total_qty: number;
  total_revenue: number;
}

export async function getTopSellingProducts(
  store_id: string,
  environment: "sandbox" | "production",
  employee_id: string,
  range: "1d" | "7d" | "30d" | "3m" = "30d",
  limit = 10,
) {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_top_selling_products", {
    p_store_id: store_id,
    p_environment: environment,
    p_employee_id: employee_id,
    p_range: range,
    p_limit: limit,
  });

  if (error) {
    return {
      error,
      data: null,
    };
  }

  return {
    error: null,
    data: (data || []) as TopSellingProductRow[],
  };
}
