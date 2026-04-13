"use server";

import { createServer } from "@/lib/supabase/server";
import { toOperationalPostgrestError } from "@/lib/errors/operational-error";
import { appLogger } from "@/lib/observability/logger";
import type { PostgrestError } from "@supabase/supabase-js";

export interface CashSession {
  session_id: string;
  cash_register_id: string;
  cash_register_name: string;
  status: "open" | "closed";
  opened_at: string;
  closed_at: string | null;
  duration_minutes: number;
  opened_by_employee_id: string;
  opened_by_employee_name: string;
  closed_by_employee_id: string | null;
  closed_by_employee_name: string | null;
  opening_cash: number;
  closing_cash: number;
  total_sales_count: number;
  total_sales_amount: number;
  total_subtotal: number;
  total_discounts: number;
  total_taxes: number;
  total_refunds_count: number;
  total_refunds_amount: number;
  cash_sales_amount: number;
  card_sales_amount: number;
  mixed_sales_amount: number;
  expected_cash: number;
  cash_variance: number;
  notes: string | null;
  session_timezone: string | null;
  total_count: number;
}

interface GetCashSessionsHistoryProps {
  store_id: string;
  environment: "sandbox" | "production";
  actor_employee_id: string | null;
  cash_register_id?: string | null;
  status?: string | null;
  search?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  limit: number;
  offset: number;
}

export const getCashSessionsHistoryAction = async ({
  store_id,
  environment,
  actor_employee_id,
  cash_register_id,
  status,
  search,
  start_date,
  end_date,
  limit,
  offset,
}: GetCashSessionsHistoryProps): Promise<{
  error: PostgrestError | null;
  data: CashSession[] | null;
}> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_cash_sessions_history", {
      p_store_id: store_id,
      p_environment: environment,
      p_actor_employee_id: actor_employee_id,
      p_cash_register_id: cash_register_id ?? null,
      p_status: status === "all" ? null : (status ?? null),
      p_search: search?.trim() || null,
      p_start_date: start_date ?? null,
      p_end_date: end_date ?? null,
      p_limit: limit,
      p_offset: offset,
    });

    if (error) {
      appLogger.error("CASH_HISTORY", "RPC get_cash_sessions_history failed", {
        store_id,
        actor_employee_id,
        cash_register_id,
        environment,
        error,
        limit,
        offset,
      });
      return { error, data: [] };
    }

    return { error: null, data: data || [] };
  } catch (error: unknown) {
    appLogger.error("CASH_HISTORY", "Unhandled error fetching cash session history", {
      store_id,
      actor_employee_id,
      cash_register_id,
      environment,
      error,
      limit,
      offset,
    });
    return {
      error: toOperationalPostgrestError(error, {
        code: "GET_CASH_SESSIONS_HISTORY_FAILED",
        message: "No pudimos cargar el historial de cajas.",
      }),
      data: [],
    };
  }
};
