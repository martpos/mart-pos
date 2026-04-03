"use server";

import { createServer } from "@/lib/supabase/server";
import { Customer, CustomerUpdateInput } from "@/types/customer";
import { PostgrestError } from "@supabase/supabase-js";

export async function setCustomerDataAction({
  customerId,
  environment,
  actorEmployeeId,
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
}: CustomerUpdateInput): Promise<{ error: PostgrestError | null; data: Customer | null }> {
  const supabase = await createServer();
  const resolvedLegalName =
    (legalName ?? "").trim() || (fullName ?? "").trim() || null;

  try {
    const { data, error } = await supabase.rpc("set_customer_data", {
      p_customer_id: customerId,
      p_environment: environment,
      p_actor_employee_id: actorEmployeeId,
      p_full_name: fullName ?? null,
      p_phone: phone ?? null,
      p_country_code: countryCode ?? null,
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
