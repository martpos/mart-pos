"use server";

import { createServer } from "@/lib/supabase/server";
import { toOperationalPostgrestError } from "@/lib/errors/operational-error";
import { appLogger } from "@/lib/observability/logger";
import type { PostgrestError } from "@supabase/supabase-js";

export interface OpenCashSession {
  session_id: string;
  status: "SESSION_OPEN";
  opened_at: string;
}

export async function getOpenCashSessionAction(input: {
  storeId: string;
  cashRegisterId: string;
  environment: "sandbox" | "production";
}): Promise<{ error: PostgrestError | null; data: OpenCashSession | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_cash_register_session", {
      p_store_id: input.storeId,
      p_cash_register_id: input.cashRegisterId,
      p_environment: input.environment,
    });

    if (error) {
      appLogger.error(
        "OPEN_CASH_SESSION",
        "RPC get_cash_register_session failed",
        {
          storeId: input.storeId,
          cashRegisterId: input.cashRegisterId,
          environment: input.environment,
          error,
        },
      );

      return { error, data: null };
    }

    const row = Array.isArray(data)
      ? ((data[0] as OpenCashSession | undefined) ?? null)
      : ((data as OpenCashSession | null) ?? null);

    return { error: null, data: row };
  } catch (error: unknown) {
    appLogger.error(
      "OPEN_CASH_SESSION",
      "Unhandled error fetching open cash session",
      {
        storeId: input.storeId,
        cashRegisterId: input.cashRegisterId,
        environment: input.environment,
        error,
      },
    );

    return {
      error: toOperationalPostgrestError(error, {
        code: "GET_OPEN_CASH_SESSION_FAILED",
        message: "No pudimos cargar la sesión de caja abierta.",
      }),
      data: null,
    };
  }
}
