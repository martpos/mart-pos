"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface CreateSaleItem {
  product_id: string;
  qty: number;
  unit_price: number;
  discount: number;
  tax: number;
  name: string;
}

export async function createSalePOSAction({
  storeId,
  sessionId,
  items,
  method,
  amount,
}: {
  storeId: string;
  sessionId: string | null;
  items: CreateSaleItem[];
  method: "cash" | "card";
  amount: number;
}): Promise<{ data: any; error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("create_sale", {
      p_store_id: storeId,
      p_cash_session_id: sessionId,
      p_items: items,
      p_method: method,
      p_amount: amount,
    });

    console.log(error);

    return { data, error };
  } catch (error: any) {
    return { data: null, error };
  }
}
