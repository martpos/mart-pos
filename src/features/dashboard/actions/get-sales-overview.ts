"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface SalesOverview {
  sales_count: number;
  gross_sales: number;
  net_sales: number;
  avg_ticket: number;
  items_sold: number;
  refund_count: number;
  refund_amount: number;
  best_sale_hour: number | null;
  comparison_previous_period: {
    sales_count: number;
    gross_sales: number;
    net_sales: number;
    avg_ticket: number;
    items_sold: number;
    refund_count: number;
    refund_amount: number;
  } | null;
}

export async function getSalesOverviewAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  range?: "1d" | "7d" | "30d" | "3m";
}): Promise<{ error: PostgrestError | null; data: SalesOverview | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_sales_overview", {
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
      p_range: input.range ?? "30d",
    });

    const row = Array.isArray(data)
      ? ((data[0] as SalesOverview | undefined) ?? null)
      : ((data as SalesOverview | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
