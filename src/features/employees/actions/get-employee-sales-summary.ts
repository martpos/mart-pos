"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface EmployeeSalesSummary {
  employee_id: string;
  employee_name: string;
  role: string;
  sales_count: number;
  total_sales: number;
  products_sold: number;
  avg_ticket: number;
  total_profit: number;
  last_sale_at: string | null;
}

export async function getEmployeeSalesSummaryAction(input: {
  employeeId: string;
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  range?: "1d" | "7d" | "30d" | "3m";
}): Promise<{ error: PostgrestError | null; data: EmployeeSalesSummary | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_employee_sales_summary", {
      p_employee_id: input.employeeId,
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
      p_range: input.range ?? "30d",
    });

    const row = Array.isArray(data)
      ? ((data[0] as EmployeeSalesSummary | undefined) ?? null)
      : ((data as EmployeeSalesSummary | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
