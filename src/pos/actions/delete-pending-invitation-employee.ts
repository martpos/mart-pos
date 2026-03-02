"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const deletePendingInvitationEmployeeAction = async (
  employeeId: string,
  actorEmployeeId: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc(
      "delete_pending_invitation_employee",
      {
        p_employee_id: employeeId,
        p_actor_employee_id: actorEmployeeId,
      },
    );
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
