"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface CashSessionDetail {
  session_id: string;
  cash_register_id: string;
  cash_register_name: string;
  status: "open" | "closed";
  opened_at: string;
  closed_at: string | null;
  opened_by_employee_name: string | null;
  closed_by_employee_name: string | null;
  opening_cash: number;
  closing_cash: number;
  expected_cash: number;
  cash_variance: number;
  total_sales_count: number;
  total_sales_amount: number;
  cash_sales_amount: number;
  card_sales_amount: number;
  mixed_sales_amount: number;
  refunds_count: number;
  refunds_amount: number;
  notes: string | null;
}

export async function getCashSessionDetailAction(input: {
  cashSessionId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
}): Promise<{ error: PostgrestError | null; data: CashSessionDetail | null }> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_cash_session_detail", {
      p_cash_session_id: input.cashSessionId,
      p_environment: input.environment,
      p_actor_employee_id: input.actorEmployeeId,
    });

    const row = Array.isArray(data)
      ? ((data[0] as CashSessionDetail | undefined) ?? null)
      : ((data as CashSessionDetail | null) ?? null);

    return { error, data: row };
  } catch (error: any) {
    return { error, data: null };
  }
}
