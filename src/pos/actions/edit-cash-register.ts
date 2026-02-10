"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const editCashRegisterAction = async (
  cashRegisterId: string,
  name: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("edit_cash_register", {
      p_cash_register_id: cashRegisterId,
      p_name: name,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
