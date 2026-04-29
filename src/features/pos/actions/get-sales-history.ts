"use server";

import { createServer } from "@/lib/supabase/server";
import { toOperationalPostgrestError } from "@/lib/errors/operational-error";
import { appLogger } from "@/lib/observability/logger";
import { PostgrestError } from "@supabase/supabase-js";
import { executeUpdateSaleStatus } from "../lib/critical-actions";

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
  fiscal_uid: string | null;
  is_refund: boolean;
  is_offline: boolean;
  notes: string | null;
  sale_timezone?: string | null;
  total_count: number;
}

function normalizeSaleHistoryRow(row: any): SaleItem {
  const fiscalUid = row?.fiscal_uid ?? row?.cufe ?? null;
  return {
    ...row,
    fiscal_uid: fiscalUid,
  };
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
      appLogger.error("SALES_HISTORY", "RPC get_sales_history failed", {
        store_id,
        actor_employee_id,
        employee_id,
        environment,
        error,
      });
      return { error: error, data: [] };
    }

    return {
      error: null,
      data: Array.isArray(data) ? data.map(normalizeSaleHistoryRow) : [],
    };
  } catch (error: unknown) {
    appLogger.error("SALES_HISTORY", "Unhandled error fetching sales history", {
      store_id,
      actor_employee_id,
      employee_id,
      environment,
      error,
    });
    return {
      error: toOperationalPostgrestError(error, {
        code: "GET_SALES_HISTORY_FAILED",
        message:
          "No pudimos cargar el historial de ventas. Intenta nuevamente.",
      }),
      data: [],
    };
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
    const { error, data } = await executeUpdateSaleStatus(
      {
        storeId: store_id,
        saleId: sale_id,
        newStatus: new_status,
        cashRegisterId: cash_register_id,
        pin,
      },
      {
        rpc: async (payload) => supabase.rpc("update_sale_status_secure", payload),
      },
    );

    if (error) {
      appLogger.error("SALES_STATUS", "RPC update_sale_status_secure failed", {
        store_id,
        sale_id,
        cash_register_id,
        new_status,
        error,
        pinProvided: pin !== null,
      });
      return { error, data: [] };
    }

    return {
      error: null,
      data: data || [],
    };
  } catch (error: unknown) {
    appLogger.error("SALES_STATUS", "Unhandled error updating sale status", {
      store_id,
      sale_id,
      cash_register_id,
      new_status,
      error,
      pinProvided: pin !== null,
    });
    return {
      error: toOperationalPostgrestError(error, {
        code: "UPDATE_SALE_STATUS_FAILED",
        message: "No pudimos actualizar el estado de la venta.",
      }).message,
      data: [],
    };
  }
};
