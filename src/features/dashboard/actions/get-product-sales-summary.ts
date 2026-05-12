"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface ProductSalesSummary {
  product_id: string;
  product_name: string;
  sku: string | null;
  units_sold: number;
  gross_revenue: number;
  sales_count: number;
  avg_sale_price: number;
  last_sale_at: string | null;
  first_sale_at: string | null;
  refund_units: number;
  refund_amount: number;
}

export async function getProductSalesSummaryAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  productId: string;
  actorEmployeeId: string;
  range?: "1d" | "7d" | "30d" | "3m";
}): Promise<{ error: PostgrestError | null; data: ProductSalesSummary | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_product_sales_summary", {
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_product_id: input.productId,
      p_actor_employee_id: input.actorEmployeeId,
      p_range: input.range ?? "30d",
    });

    const row = Array.isArray(data)
      ? ((data[0] as ProductSalesSummary | undefined) ?? null)
      : ((data as ProductSalesSummary | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
