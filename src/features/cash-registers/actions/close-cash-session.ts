"use server";

import { createServer } from "@/lib/supabase/server";
import { appLogger } from "@/lib/observability/logger";
import { PostgrestError } from "@supabase/supabase-js";
import { executeCashSessionMutation } from "@features/pos/lib/critical-actions";

export async function closeCashSessionPOSAction({
  sessionId,
  closingCash,
  pin,
  actorEmployeeId,
  environment,
}: {
  sessionId: string;
  closingCash: number;
  pin: string | null;
  actorEmployeeId: string;
  environment: "sandbox" | "production";
}): Promise<{ error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { error } = await executeCashSessionMutation(
      {
        entityId: sessionId,
        amount: closingCash,
        pin,
        actorEmployeeId,
        environment,
      },
      {
        payloadKey: "p_session_id",
        errorCode: "CLOSE_CASH_SESSION_FAILED",
        errorMessage: "No pudimos cerrar la caja. Intenta de nuevo.",
        rpc: async (payload) => supabase.rpc("close_cash_session", payload),
      },
    );

    if (error) {
      appLogger.warn("CASH_SESSION", "Failed to close cash session", {
        sessionId,
        actorEmployeeId,
        environment,
        error,
        pinProvided: Boolean(pin),
      });
    }

    return { error };
  } catch (error: unknown) {
    appLogger.error("CASH_SESSION", "Unhandled error closing cash session", {
      sessionId,
      actorEmployeeId,
      environment,
      error,
      pinProvided: Boolean(pin),
    });
    throw error;
  }
}
