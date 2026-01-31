"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";

export const getDashboardSummary = cache(async (store_id: string) => {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_monthly_sales_comparison", {
    p_store_id: store_id,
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
});
