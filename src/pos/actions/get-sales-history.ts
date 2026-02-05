"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";

interface GetSalesHistoryProps {
  store_id: string;
  startDate: string | null;
  endDate: string | null;
  status: string | null;
  employee_id: string | null;
  sale_id: string | null;
  limit: number;
  offset: number;
}

export const getSalesHistoryAction = cache(
  async ({
    employee_id,
    limit,
    offset,
    sale_id,
    status,
    store_id,
  }: GetSalesHistoryProps) => {
    const supabase = await createServer();

    const rpcParams = {
      p_store_id: store_id,
      p_start_date: null,
      p_end_date: null,
      p_status: status === "all" ? null : status || null,
      p_employee_id: employee_id || null,
      p_limit: limit,
      p_offset: offset,
      p_sale_id: sale_id || null,
    };

    try {
      const { data, error } = await supabase.rpc(
        "get_sales_history",
        rpcParams,
      );

      console.log("data", data);

      if (error) {
        console.error("RPC Error (get_sales_history):", error);
        return { error: error.message, data: [] };
      }

      return {
        error: null,
        data: data || [],
      };
    } catch (err) {
      console.error("Server Action Error:", err);
      return { error: "Failed to fetch sales history", data: [] };
    }
  },
);
