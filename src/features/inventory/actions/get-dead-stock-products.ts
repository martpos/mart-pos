"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface DeadStockProductRow {
  product_id: string;
  product_name: string;
  sku: string | null;
  on_hand: number;
  cost_price: number | null;
  inventory_cost_value: number;
  last_sale_at: string | null;
  days_without_sales: number;
  created_at: string;
}

export async function getDeadStockProductsAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  daysWithoutSales?: number;
  limit?: number;
}): Promise<{ error: PostgrestError | null; data: DeadStockProductRow[] | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_dead_stock_products", {
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
      p_days_without_sales: input.daysWithoutSales ?? 30,
      p_limit: input.limit ?? 50,
    });

    return { error, data: (data as DeadStockProductRow[] | null) ?? [] };
  } catch (error: any) {
    return { error, data: null };
  }
}
