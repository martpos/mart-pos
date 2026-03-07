"use server";

import { createServer } from "@/lib/supabase/server";
import { CustomerCreateInput } from "@/pos/types/customer";
import { PostgrestError } from "@supabase/supabase-js";

export async function createCustomerAction({
  storeId,
  fullName,
  phone,
  email,
  documentId,
  address,
  notes,
  actorEmployeeId,
}: CustomerCreateInput): Promise<{ error: PostgrestError | null; data: string | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("create_customer", {
      p_store_id: storeId,
      p_full_name: fullName,
      p_phone: phone,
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
