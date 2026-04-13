"use server";

import { createServer } from "@/lib/supabase/server";
import { toOperationalPostgrestError } from "@/lib/errors/operational-error";
import { appLogger } from "@/lib/observability/logger";
import { PostgrestError } from "@supabase/supabase-js";

export async function getSalesByRegisterAction({
  cashRegisterId,
  cashSessionId,
  invoiceId,
  actorEmployeeId,
  limit = 20,
  offset = 0,
}: {
  cashRegisterId: string;
  cashSessionId: string | null;
  invoiceId: number | null;
  actorEmployeeId: string;
  limit?: number;
  offset?: number;
}): Promise<{ data: any[] | null; error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_sales_by_register", {
      p_cash_register_id: cashRegisterId,
      p_cash_session_id: cashSessionId ?? null,
      p_invoice_id: invoiceId ?? null,
      p_limit: limit,
      p_offset: offset,
      p_actor_employee_id: actorEmployeeId,
    });

    if (error) {
      appLogger.error("SALES_REGISTER", "RPC get_sales_by_register failed", {
        cashRegisterId,
        cashSessionId,
        invoiceId,
        actorEmployeeId,
        limit,
        offset,
        error,
      });
    }

    return { data: data || [], error };
  } catch (error: unknown) {
    appLogger.error("SALES_REGISTER", "Unhandled error getting sales by register", {
      cashRegisterId,
      cashSessionId,
      invoiceId,
      actorEmployeeId,
      limit,
      offset,
      error,
    });
    return {
      data: null,
      error: toOperationalPostgrestError(error, {
        code: "GET_SALES_BY_REGISTER_FAILED",
        message: "No pudimos cargar las ventas de la caja.",
      }),
    };
  }
}
