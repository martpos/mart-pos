"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function openCashSessionAction({
  cashRegisterId,
  openingCash,
  pin,
}: {
  cashRegisterId: string;
  openingCash: number;
  pin: string | null;
}): Promise<{ error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { error } = await supabase.rpc("open_cash_session", {
      p_cash_register_id: cashRegisterId,
      p_opening_cash: openingCash,
      p_pin: pin,
    });

    return { error };
  } catch (error: any) {
    return { error };
  }
}
