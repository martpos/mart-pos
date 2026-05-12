"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface TopCustomerRow {
  customer_id: string;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  sales_count: number;
  total_spent: number;
  avg_ticket: number;
  last_purchase_at: string | null;
}

export async function getTopCustomersAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  range?: "1d" | "7d" | "30d" | "3m";
  limit?: number;
}): Promise<{ error: PostgrestError | null; data: TopCustomerRow[] | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_top_customers", {
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
      p_range: input.range ?? "30d",
      p_limit: input.limit ?? 10,
    });

    return { error, data: (data as TopCustomerRow[] | null) ?? [] };
  } catch (error: any) {
    return { error, data: null };
  }
}
