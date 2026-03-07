"use server";

import { createServer } from "@/lib/supabase/server";
import { CustomerUpdateInput } from "@/pos/types/customer";
import { PostgrestError } from "@supabase/supabase-js";

export async function setCustomerDataAction({
  customerId,
  fullName,
  phone,
  email,
  documentId,
  address,
  notes,
  actorEmployeeId,
}: CustomerUpdateInput): Promise<{ error: PostgrestError | null; data: string | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("set_customer_data", {
      p_customer_id: customerId,
      p_full_name: fullName ?? null,
      p_phone: phone ?? null,
      p_email: email ?? null,
      p_document_id: documentId ?? null,
      p_address: address ?? null,
      p_notes: notes ?? null,
      p_actor_employee_id: actorEmployeeId,
    });

    return { error, data: data ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
}
