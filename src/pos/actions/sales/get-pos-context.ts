"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function getPOSContextAction({
  storeId,
  cashRegisterId,
}: {
  storeId: string;
  cashRegisterId: string;
}): Promise<{
  data: {
    sessionStatus: string;
    sessionId: string | null;
  } | null;
  error: PostgrestError | null;
}> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_pos_context", {
      p_store_id: storeId,
      p_cash_register_id: cashRegisterId,
    });

    if (error) return { data: null, error };

    return {
      data: {
        sessionStatus: data?.session?.status ?? "SESSION_CLOSED",
        sessionId: data?.session?.session_id ?? null,
      },
      error: null,
    };
  } catch (error: any) {
    return { data: null, error };
  }
}
