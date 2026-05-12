"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface StoreOperationalOverview {
  store_id: string;
  store_name: string;
  environment: "sandbox" | "production";
  currency_code: string | null;
  timezone: string | null;
  product_count: number;
  customer_count: number;
  employee_count: number;
  open_cash_session_count: number;
  today_sales_count: number;
  today_sales_total: number;
}

export async function getStoreOperationalOverviewAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
}): Promise<{ error: PostgrestError | null; data: StoreOperationalOverview | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_store_operational_overview", {
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
    });

    const row = Array.isArray(data)
      ? ((data[0] as StoreOperationalOverview | undefined) ?? null)
      : ((data as StoreOperationalOverview | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
