"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface InventoryOverview {
  total_products: number;
  active_products: number;
  inactive_products: number;
  public_products: number;
  products_with_stock: number;
  products_low_stock: number;
  total_stock_units: number;
  inventory_cost_value: number;
  inventory_retail_value: number;
  potential_margin_value: number;
  last_product_created_at: string | null;
}

export async function getInventoryOverviewAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  lowStockThreshold?: number;
}): Promise<{ error: PostgrestError | null; data: InventoryOverview | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_inventory_overview", {
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
      p_low_stock_threshold: input.lowStockThreshold ?? 10,
    });

    const row = Array.isArray(data)
      ? ((data[0] as InventoryOverview | undefined) ?? null)
      : ((data as InventoryOverview | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
