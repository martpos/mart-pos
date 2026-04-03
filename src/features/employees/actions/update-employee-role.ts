"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const updateEmployeeRoleAction = async (
  employeeId: string,
  role: string,
  actorEmployeeId: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("update_employee_role", {
      p_employee_id: employeeId,
      p_role: role,
      p_actor_employee_id: actorEmployeeId,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
