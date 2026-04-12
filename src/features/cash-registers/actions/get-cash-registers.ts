"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";
import { cache } from "react";

interface CashRegisterItem {
  id: string;
  store_id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  store_timezone: string | null;
}

export const getCashRegistersAction = cache(
  async (
    store_id: string,
  ): Promise<{
    error: PostgrestError | null;
    data: CashRegisterItem[] | null;
  }> => {
    const supabase = await createServer();

    try {
      const { data, error } = await supabase.rpc("get_store_cash_registers", {
        p_store_id: store_id,
      });

      return { error, data: data || [] };
    } catch (error: any) {
      return {
        error,
        data: null,
      };
    }
  },
);
