"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function getPOSContextAction({
  storeId,
  cashRegisterId,
  environment,
}: {
  storeId: string;
  cashRegisterId: string;
  environment: "sandbox" | "production";
}): Promise<{
  data: {
    sessionStatus: string;
    sessionId: string | null;
    openedAt: string | null;
  } | null;
  error: PostgrestError | null;
}> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_pos_context", {
      p_store_id: storeId,
      p_cash_register_id: cashRegisterId,
      p_environment: environment,
    });
    if (error) {
      const message = String(error.message || "").toUpperCase();
      if (message.includes("SESSION_NOT_FOUND")) {
        return {
          data: {
            sessionStatus: "SESSION_CLOSED",
            sessionId: null,
            openedAt: null,
          },
          error: null,
        };
      }
      return { data: null, error };
    }

    return {
      data: {
        sessionStatus: data?.session?.status ?? "SESSION_NOT_FOUND",
        sessionId: data?.session?.session_id ?? null,
        openedAt: data?.session?.opened_at ?? null,
      },
      error: null,
    };
  } catch (error: any) {
    return { data: null, error };
  }
}
