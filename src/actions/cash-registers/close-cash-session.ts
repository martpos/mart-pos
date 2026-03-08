"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function closeCashSessionPOSAction({
  sessionId,
  closingCash,
  pin,
  actorEmployeeId,
}: {
  sessionId: string;
  closingCash: number;
  pin: string | null;
  actorEmployeeId: string;
}): Promise<{ error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { error } = await supabase.rpc("close_cash_session", {
      p_session_id: sessionId,
      p_closing_cash: closingCash,
      p_pin: pin ?? null,
      p_actor_employee_id: actorEmployeeId,
    });

    return { error };
  } catch (error: any) {
    return { error };
  }
}
