"use server";

import { createServer } from "@/lib/supabase/server";
import { Customer, CustomerUpdateInput } from "@/types/customer";
import { PostgrestError } from "@supabase/supabase-js";

export async function setCustomerDataAction({
  customerId,
  fullName,
  phone,
  email,
  legalName,
  tradeName,
  billingEmail,
  billingPhone,
  address,
  documentTypeCode,
  documentNumber,
  dv,
  municipalityId,
  organizationTypeId,
  tributeId,
  fiscalResponsibilities,
  notes,
  actorEmployeeId,
}: CustomerUpdateInput): Promise<{ error: PostgrestError | null; data: Customer | null }> {
  const supabase = await createServer();
  const resolvedLegalName =
    (legalName ?? "").trim() || (fullName ?? "").trim() || null;

  try {
    const { data, error } = await supabase.rpc("set_customer_data", {
      p_customer_id: customerId,
      p_full_name: fullName ?? null,
      p_phone: phone ?? null,
      p_email: email ?? null,
      p_legal_name: resolvedLegalName,
      p_trade_name: tradeName ?? null,
      p_billing_email: billingEmail ?? null,
      p_billing_phone: billingPhone ?? null,
      p_address: address ?? null,
      p_document_type_code: documentTypeCode ?? null,
      p_document_number: documentNumber ?? null,
      p_dv: dv ?? null,
      p_municipality_id: municipalityId ?? null,
      p_organization_type_id: organizationTypeId ?? null,
      p_tribute_id: tributeId ?? null,
      p_fiscal_responsibilities: fiscalResponsibilities ?? null,
      p_notes: notes ?? null,
      p_actor_employee_id: actorEmployeeId,
    });

    const customer = Array.isArray(data) ? data[0] : data;
    return { error, data: (customer as Customer | null) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
}
