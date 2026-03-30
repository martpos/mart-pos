"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function setCustomerStatusAction(
  customerId: string,
  environment: "sandbox" | "production",
  isActive: boolean,
  actorEmployeeId: string,
): Promise<{ error: PostgrestError | null; data: string | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("set_customer_status", {
      p_customer_id: customerId,
      p_environment: environment,
      p_is_active: isActive,
      p_actor_employee_id: actorEmployeeId,
    });

    return { error, data: data ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
}
