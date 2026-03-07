"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface CreateSaleItem {
  product_id: string;
  qty: number;
  unit_price: number;
  original_unit_price?: number;
  cost?: number | null;
  discount: number;
  tax: number;
  name: string;
}

export async function createSalePOSAction({
  storeId,
  sessionId,
  employeeId,
  customerId,
  items,
  method,
  amount,
  invoiceId,
  moneyReceived,
  saleDate,
  isOffline,
  changeAmount,
}: {
  storeId: string;
  sessionId: string | null;
  employeeId: string;
  customerId?: string | null;
  items: CreateSaleItem[];
  method: "cash" | "card";
  amount: number;
  invoiceId: number;
  moneyReceived: number | null;
  saleDate: string | null;
  isOffline: boolean;
  changeAmount: number;
}): Promise<{ data: any; error: PostgrestError | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("create_sale_pos", {
      p_store_id: storeId,
      p_cash_session_id: sessionId,
      p_items: items,
      p_method: method,
      p_amount: amount,
      p_invoice_id: invoiceId,
      p_money_received: moneyReceived,
      p_sale_date: saleDate,
      p_is_offline: isOffline,
      p_change_amount: changeAmount,
      p_employee_id: employeeId,
      p_customer_id: customerId ?? null,
    });

    console.log(error);

    return { data, error };
  } catch (error: any) {
    return { data: null, error };
  }
}
