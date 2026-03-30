"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";

export const getDashboardSummary = cache(
  async (
    store_id: string,
    environment: "sandbox" | "production",
    employee_id?: string | null,
  ) => {
    const supabase = await createServer();

    const { data, error } = await supabase.rpc("get_monthly_sales_comparison", {
      p_store_id: store_id,
      p_environment: environment,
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
  },
);
