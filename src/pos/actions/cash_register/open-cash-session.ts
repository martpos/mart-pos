"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function openCashSessionAction({
  cashRegisterId,
  openingCash,
  pin,
  actorEmployeeId,
}: {
  cashRegisterId: string;
  openingCash: number;
  pin: string | null;
  actorEmployeeId: string;
}): Promise<{ error: PostgrestError | null }> {
  const supabase = await createServer();

  console.log("pin", pin);

  try {
    const { error } = await supabase.rpc("open_cash_session", {
      p_cash_register_id: cashRegisterId,
      p_opening_cash: openingCash,
      p_pin: pin ?? null,
      p_actor_employee_id: actorEmployeeId,
    });

    console.log(error);

    return { error };
  } catch (error: any) {
    return { error };
  }
}
