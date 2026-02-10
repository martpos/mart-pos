"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const toggleEmployeeStatusAction = async (
  employeeId: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("toggle_employee_status", {
      p_employee_id: employeeId,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
