"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const toggleStoreActiveAction = async (
  storeId: string,
  active: boolean,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("toggle_store_active", {
      p_store_id: storeId,
      p_active: active,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
