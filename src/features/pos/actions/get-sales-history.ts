"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

interface SaleItem {
  id: string;
  sale_id: string;
  sale_number: number;
  store_id: string;
  environment: "sandbox" | "production";
  cash_register_id: string;
  cash_register_name: string;
  cash_session_id: string | null;
  created_at: string;
  sale_date: string | null;
  customer_id: string | null;
  customer_name: string | null;
  customer_email: string | null;
  employee_name: string;
  payment_method: string;
  payment_amount: number | null;
  money_received: number | null;
  change_amount: number | null;
  currency_code: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  total_items_quantity: number | null;
  status: string;
  has_electronic_invoice: boolean;
  electronic_invoice_status: string | null;
  cufe: string | null;
  is_refund: boolean;
  is_offline: boolean;
  notes: string | null;
  sale_timezone?: string | null;
  total_count: number;
}

interface GetSalesHistoryProps {
  store_id: string;
  environment: "sandbox" | "production";
  startDate: string | null;
  endDate: string | null;
  status: string | null;
  search?: string | null;
  employee_id: string;
  actor_employee_id: string;
  sale_id?: string | null;
  limit: number;
  offset: number;
}

export const getSalesHistoryAction = async ({
  actor_employee_id,
  employee_id,
  endDate,
  limit,
  offset,
  sale_id,
  search,
  startDate,
  status,
  store_id,
  environment,
}: GetSalesHistoryProps): Promise<{
  error: PostgrestError | null;
  data: SaleItem[] | null;
}> => {
  if (!store_id || !environment || !employee_id || !actor_employee_id) {
    return {
      error: {
        code: "BAD_REQUEST",
        details: "",
        hint: "",
        message:
          "BAD_REQUEST: p_store_id, p_environment, p_employee_id and p_actor_employee_id are required.",
      } as PostgrestError,
      data: [],
    };
  }

  const supabase = await createServer();

  const rpcParams = {
    p_store_id: store_id,
    p_environment: environment,
    p_start_date: startDate || null,
    p_end_date: endDate || null,
    p_status: status === "all" ? null : status || null,
    p_employee_id: employee_id,
    p_actor_employee_id: actor_employee_id,
    p_limit: limit,
    p_offset: offset,
    p_sale_id: sale_id || null,
    p_search: search?.trim() || null,
  };

  try {
    const { data, error } = await supabase.rpc("get_sales_history", rpcParams);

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
};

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
