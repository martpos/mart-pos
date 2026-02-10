"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const changeCashRegisterPinAction = async (
  cashRegisterId: string,
  newPin: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("change_cash_register_pin", {
      p_cash_register_id: cashRegisterId,
      p_new_pin: newPin,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
