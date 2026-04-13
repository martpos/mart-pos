"use server";

import { createServer } from "@/lib/supabase/server";
import { toOperationalPostgrestError } from "@/lib/errors/operational-error";
import { appLogger } from "@/lib/observability/logger";
import { PostgrestError } from "@supabase/supabase-js";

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
    const { error } = await supabase.rpc("open_cash_session", {
      p_cash_register_id: cashRegisterId,
      p_opening_cash: openingCash,
      p_pin: pin ?? null,
      p_actor_employee_id: actorEmployeeId,
      p_environment: environment,
    });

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
    return {
      error: toOperationalPostgrestError(error, {
        code: "OPEN_CASH_SESSION_FAILED",
        message: "No pudimos abrir la caja. Intenta de nuevo.",
      }),
    };
  }
}
