"use server";

import { createServer } from "@/lib/supabase/server";

export async function getDashboardMetris(
  store_id: string,
  environment: "sandbox" | "production",
  timeRange: string,
  employee_id?: string | null,
) {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_sales_trend", {
    p_store_id: store_id,
    p_environment: environment,
    p_range: timeRange,
    p_employee_id: employee_id ?? null,
  });

  if (error) {
    return {
      error,
      data: null,
    };
  }

  return {
    error: null,
    data: data || [],
  };
}
