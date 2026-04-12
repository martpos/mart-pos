"use server";

import { createServer } from "@/lib/supabase/server";

export interface EmployeeSalesComparisonRow {
  employee_id: string;
  employee_name: string;
  sales_count: number;
  total_sales: number;
  products_sold: number;
  total_profit: number;
}

export async function getEmployeeSalesComparison(
  store_id: string,
  environment: "sandbox" | "production",
  employee_id: string,
  range: "1d" | "7d" | "30d" | "3m" = "30d",
) {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_employee_sales_comparison", {
    p_store_id: store_id,
    p_environment: environment,
    p_employee_id: employee_id,
    p_range: range,
  });

  if (error) {
    return {
      error,
      data: null,
    };
  }

  return {
    error: null,
    data: (data || []) as EmployeeSalesComparisonRow[],
  };
}
