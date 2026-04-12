"use server";

import { createServer } from "@/lib/supabase/server";

export interface SalesTrendEventRow {
  sale_id: string;
  sale_number: number | null;
  sale_date: string;
  sale_timezone: string | null;
  effective_timezone: string;
  sale_local_date: string;
  sale_local_time: string;
  sale_local_hour_key: string;
  sale_local_minute_key: string;
  total_sales: number;
  employee_id: string | null;
  employee_name: string | null;
  cash_register_id: string | null;
  cash_session_id: string | null;
}

export async function getDashboardMetris(
  store_id: string,
  environment: "sandbox" | "production",
  timeRange: string,
  employee_id?: string | null,
) {
  if (!store_id || !environment || !employee_id) {
    return {
      error: {
        code: "BAD_REQUEST",
        details: "",
        hint: "",
        message:
          "BAD_REQUEST: p_store_id, p_environment and p_employee_id are required.",
      },
      data: null,
    };
  }

  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_sales_trend_events", {
    p_store_id: store_id,
    p_environment: environment,
    p_range: timeRange,
    p_employee_id: employee_id,
  });

  if (error) {
    return {
      error,
      data: null,
    };
  }

  return {
    error: null,
    data: (data || []) as SalesTrendEventRow[],
  };
}
