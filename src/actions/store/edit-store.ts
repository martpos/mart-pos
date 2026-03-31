"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const editStoreAction = async (params: {
  storeId: string;
  employeeId: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  logoUrl: string | null;
  currencyCode?: string | null;
}): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("update_store", {
      p_store_id: params.storeId,
      p_employee_id: params.employeeId,
      p_name: params.name ?? null,
      p_address: params.address ?? null,
      p_phone: params.phone ?? null,
      p_logo_url: params.logoUrl ?? null,
      p_city: params.city ?? null,
      p_currency_code: params.currencyCode ?? null,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
