"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const createCashRegisterAction = async (
  storeId: string,
  name: string,
  pin: string,
  employee_id: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("create_cash_register", {
      p_store_id: storeId,
      p_name: name,
      p_pin: pin,
      p_employee_id: employee_id,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
