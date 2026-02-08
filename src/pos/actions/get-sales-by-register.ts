"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function getSalesByRegisterAction({
  cashRegisterId,
  cashSessionId,
  invoiceId,
  limit = 20,
  offset = 0,
}: {
  cashRegisterId: string;
  cashSessionId: string | null;
  invoiceId: number | null;
  limit?: number;
  offset?: number;
}): Promise<{ data: any[] | null; error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_sales_by_register", {
      p_cash_register_id: cashRegisterId,
      p_cash_session_id: cashSessionId,
      p_invoice_id: invoiceId,
      p_limit: limit,
      p_offset: offset,
    });

    console.log(error, data);

    return { data: data || [], error };
  } catch (error: any) {
    return { data: null, error };
  }
}
