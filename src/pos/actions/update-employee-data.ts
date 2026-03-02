"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const updateEmployeeDataAction = async (params: {
  employeeId: string;
  fullName: string;
  phone: string;
  secondPhone: string;
  requiresPin: boolean;
  actorEmployeeId: string;
}): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("set_employee_data", {
      p_employee_id: params.employeeId,
      p_full_name: params.fullName,
      p_phone: params.phone,
      p_second_phone: params.secondPhone,
      p_requieres_pin: params.requiresPin,
      p_actor_employee_id: params.actorEmployeeId,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
