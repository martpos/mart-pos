"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const editStoreAction = async (params: {
  storeId: string;
  name: string;
  address: string;
  phone: string;
  logoUrl: string | null;
}): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("edit_store", {
      p_store_id: params.storeId,
      p_name: params.name,
      p_address: params.address,
      p_phone: params.phone,
      p_logo_url: params.logoUrl,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
