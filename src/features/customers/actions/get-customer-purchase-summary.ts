"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface CustomerPurchaseSummary {
  customer_id: string;
  customer_name: string;
  sales_count: number;
  total_spent: number;
  avg_ticket: number;
  last_purchase_at: string | null;
  first_purchase_at: string | null;
  favorite_product_name: string | null;
  favorite_product_sku: string | null;
}

export async function getCustomerPurchaseSummaryAction(input: {
  customerId: string;
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
}): Promise<{ error: PostgrestError | null; data: CustomerPurchaseSummary | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_customer_purchase_summary", {
      p_customer_id: input.customerId,
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
    });

    const row = Array.isArray(data)
      ? ((data[0] as CustomerPurchaseSummary | undefined) ?? null)
      : ((data as CustomerPurchaseSummary | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
