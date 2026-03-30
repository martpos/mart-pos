"use server";

import { createServer } from "@/lib/supabase/server";
import { Customer } from "@/types/customer";
import { PostgrestError } from "@supabase/supabase-js";

export async function getCustomerByIdAction(
  customerId: string,
  environment: "sandbox" | "production",
  actorEmployeeId: string,
): Promise<{ error: PostgrestError | null; data: Customer | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_customer_by_id", {
      p_customer_id: customerId,
      p_environment: environment,
      p_actor_employee_id: actorEmployeeId,
    });

    const customer = Array.isArray(data) ? data[0] : data;
    return { error, data: (customer as Customer) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
}
