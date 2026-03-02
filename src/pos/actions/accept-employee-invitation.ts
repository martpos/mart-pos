"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function acceptEmployeeInvitationAction(
  employeeId: string,
): Promise<{ data: any | null; error: PostgrestError | null }> {
  const supabase = await createServer();
  try {
    const { data, error } = await supabase.rpc("accept_employee_invitation", {
      p_employee_id: employeeId,
    });

    return { data: data || null, error };
  } catch (error: any) {
    return { data: null, error };
  }
}
