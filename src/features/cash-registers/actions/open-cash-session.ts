"use server";

import { createServer } from "@/lib/supabase/server";
import { appLogger } from "@/lib/observability/logger";
import { PostgrestError } from "@supabase/supabase-js";
import { executeCashSessionMutation } from "@features/pos/lib/critical-actions";

export async function openCashSessionAction({
  cashRegisterId,
  openingCash,
  pin,
  actorEmployeeId,
  environment,
}: {
  cashRegisterId: string;
  openingCash: number;
  pin: string | null;
  actorEmployeeId: string;
  environment: "sandbox" | "production";
}): Promise<{ error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { error } = await executeCashSessionMutation(
      {
        entityId: cashRegisterId,
        amount: openingCash,
        pin,
        actorEmployeeId,
        environment,
      },
      {
        payloadKey: "p_cash_register_id",
        errorCode: "OPEN_CASH_SESSION_FAILED",
        errorMessage: "No pudimos abrir la caja. Intenta de nuevo.",
        rpc: async (payload) => supabase.rpc("open_cash_session", payload),
      },
    );

    if (error) {
      appLogger.warn("CASH_SESSION", "Failed to open cash session", {
        cashRegisterId,
        actorEmployeeId,
        environment,
        error,
        pinProvided: Boolean(pin),
      });
    }

    return { error };
  } catch (error: unknown) {
    appLogger.error("CASH_SESSION", "Unhandled error opening cash session", {
      cashRegisterId,
      actorEmployeeId,
      environment,
      error,
      pinProvided: Boolean(pin),
    });
    throw error;
  }
}
