"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const editCashRegisterAction = async (
  cashRegisterId: string,
  name: string,
  employeeId: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("set_cash_register_data", {
      p_cash_register_id: cashRegisterId,
      p_name: name,
      p_employee_id: employeeId,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
