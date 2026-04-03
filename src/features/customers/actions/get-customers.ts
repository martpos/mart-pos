"use server";

import { createServer } from "@/lib/supabase/server";
import { CustomerQueryParams, Customer } from "@/types/customer";
import { PostgrestError } from "@supabase/supabase-js";

export async function getCustomersAction({
  storeId,
  environment,
  search,
  isActive,
  limit = 50,
  offset = 0,
  actorEmployeeId,
}: CustomerQueryParams): Promise<{ error: PostgrestError | null; data: Customer[] | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_customers", {
      p_store_id: storeId,
      p_environment: environment,
      p_search: search ?? null,
      p_is_active: isActive ?? null,
      p_limit: limit,
      p_offset: offset,
      p_actor_employee_id: actorEmployeeId,
    });

    return { error, data: (data as Customer[]) ?? [] };
  } catch (error: any) {
    return { error, data: null };
  }
}
