"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";
import { cache } from "react";

interface SaleItem {
  id: string;
  sale_id: string;
  store_id: string;
  cash_register_id: string;
  cash_register_name: string;
  created_at: string;
  employee_name: string;
  payment_method: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: string;
  total_count: number;
}

interface GetSalesHistoryProps {
  store_id: string;
  startDate: string | null;
  endDate: string | null;
  status: string | null;
  employee_id?: string | null;
  actor_employee_id?: string | null;
  sale_id?: string | null;
  limit: number;
  offset: number;
}

export const getSalesHistoryAction = cache(
  async ({
    actor_employee_id,
    employee_id,
    endDate,
    limit,
    offset,
    sale_id,
    startDate,
    status,
    store_id,
  }: GetSalesHistoryProps): Promise<{
    error: PostgrestError | null;
    data: SaleItem[] | null;
  }> => {
    const supabase = await createServer();

    const rpcParams = {
      p_store_id: store_id,
      p_start_date: startDate || null,
      p_end_date: endDate || null,
      p_status: status === "all" ? null : status || null,
      p_employee_id: employee_id || null,
      p_actor_employee_id: actor_employee_id || null,
      p_limit: limit,
      p_offset: offset,
      p_sale_id: sale_id || null,
    };

    try {
      const { data, error } = await supabase.rpc(
        "get_sales_history",
        rpcParams,
      );

      if (error) {
        console.error("RPC Error (get_sales_history):", error);
        return { error: error, data: [] };
      }

      return {
        error: null,
        data: data || [],
      };
    } catch (err) {
      console.error("Server Action Error:", err);
      return { error: err as any, data: [] };
    }
  },
);

interface updateSaleStatusSecureProps {
  store_id: string;
  sale_id: string;
  new_status: "returned" | "canceled";
  cash_register_id: string;
  pin: number | null;
}

export const updateSaleStatusSecureAction = async ({
  cash_register_id,
  new_status,
  pin,
  sale_id,
  store_id,
}: updateSaleStatusSecureProps) => {
  const supabase = await createServer();

  try {
    const { error, data } = await supabase.rpc("update_sale_status_secure", {
      p_store_id: store_id,
      p_sale_id: sale_id,
      p_new_status: new_status,
      p_cash_register_id: cash_register_id,
      p_pin: pin,
    });

    console.log(cash_register_id);
    console.log(sale_id);

    console.log(pin);

    if (error) {
      console.error("RPC Error (update_sale_status_secure):", error);
      return { error: error.message, data: [] };
    }

    return {
      error: null,
      data: data || [],
    };
  } catch (err) {
    console.error("Server Action Error:", err);
    return { error: "Failed to fetch update_sale_status_secure", data: [] };
  }
};
