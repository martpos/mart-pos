"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const getStoreByIdAction = async (
  storeId: string,
): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_store_by_id", {
      p_store_id: storeId,
    });

    return { error, data: data || null };
  } catch (error: any) {
    return { error, data: null };
  }
};
