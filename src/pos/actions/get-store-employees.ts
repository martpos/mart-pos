"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";
import { cache } from "react";

export const getStoreEmployeesAction = cache(
  async (
    storeId: string,
  ): Promise<{ error: PostgrestError | null; data: any[] | null }> => {
    const supabase = await createServer();

    try {
      const { data, error } = await supabase.rpc("get_store_employees", {
        p_store_id: storeId,
      });

      console.log(data);

      return { error, data: data || [] };
    } catch (error: any) {
      return { error, data: null };
    }
  },
);
