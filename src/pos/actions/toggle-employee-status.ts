"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const toggleEmployeeStatusAction = async (
  employeeId: string,
  active: boolean,
  actorEmployeeId: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("set_employee_status", {
      p_employee_id: employeeId,
      p_active: active,
      p_actor_employee_id: actorEmployeeId,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
