"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const toggleCashRegisterStatusAction = async (
  cashRegisterId: string,
  active: boolean,
  employee_id: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("set_cash_register_status", {
      p_cash_register_id: cashRegisterId,
      p_active: active,
      p_employee_id: employee_id,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
