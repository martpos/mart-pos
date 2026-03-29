"use server";

import { createServer } from "@/lib/supabase/server";

export type FiscalSetupStatus = {
  store_id: string;
  environment: "sandbox" | "production";
  has_profile: boolean;
  has_credentials: boolean;
  has_invoice_range: boolean;
  has_credit_note_range: boolean;
  is_ready: boolean;
  current_user_role?: string;
  current_employee_id?: string;
};

export async function getFiscalSetupStatusAction(input: {
  storeId: string;
  environment?: "sandbox" | "production";
  provider?: string | null;
}) {
  if (!input.storeId) return { data: null as FiscalSetupStatus | null, error: null };

  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_fiscal_setup_status", {
    p_store_id: input.storeId,
    p_environment: input.environment ?? "sandbox",
    p_provider: input.provider ?? "factus",
  });

  return {
    data: (data as FiscalSetupStatus | null) ?? null,
    error,
  };
}
