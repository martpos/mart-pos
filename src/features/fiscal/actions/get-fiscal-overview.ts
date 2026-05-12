"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface FiscalOverview {
  total_invoices: number;
  validated_invoices: number;
  failed_invoices: number;
  pending_invoices: number;
  last_invoice_at: string | null;
  total_billed_amount: number;
}

export async function getFiscalOverviewAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
}): Promise<{ error: PostgrestError | null; data: FiscalOverview | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_fiscal_overview", {
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
    });

    const row = Array.isArray(data)
      ? ((data[0] as FiscalOverview | undefined) ?? null)
      : ((data as FiscalOverview | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
