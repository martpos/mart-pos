"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";

export const getDashboardMetris = cache(
  async (store_id: string, timeRange: string) => {
    const supabase = await createServer();

    const { data, error } = await supabase.rpc("get_sales_trend", {
      p_store_id: store_id,
      p_range: timeRange,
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
