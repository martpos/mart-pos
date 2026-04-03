"use server";

import { createServer } from "@/lib/supabase/server";
import { Customer, CustomerCreateInput } from "@/types/customer";
import { PostgrestError } from "@supabase/supabase-js";

export async function createCustomerAction({
  storeId,
  environment,
  fullName,
  phone,
  countryCode,
  email,
  notes,
  legalName,
  tradeName,
  billingEmail,
  billingPhone,
  taxId,
  countryFiscalData,
  address,
  actorEmployeeId,
}: CustomerCreateInput): Promise<{ error: PostgrestError | null; data: Customer | null }> {
  const supabase = await createServer();
  const resolvedLegalName =
    (legalName ?? "").trim() || (fullName ?? "").trim() || null;

  try {
    const { data, error } = await supabase.rpc("create_customer", {
      p_store_id: storeId,
      p_environment: environment,
      p_full_name: fullName,
      p_phone: phone,
      p_actor_employee_id: actorEmployeeId,
      p_country_code: countryCode,
      p_email: email ?? null,
      p_address: address ?? null,
      p_notes: notes ?? null,
      p_legal_name: resolvedLegalName,
      p_trade_name: tradeName ?? null,
      p_billing_email: billingEmail ?? null,
      p_billing_phone: billingPhone ?? null,
      p_tax_id: taxId ?? null,
      p_country_fiscal_data: countryFiscalData ?? {},
    });

    const customer = Array.isArray(data) ? data[0] : data;
    return { error, data: (customer as Customer | null) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
}
