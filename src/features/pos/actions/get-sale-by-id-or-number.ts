"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface GetSaleByIdOrNumberInput {
  store_id: string;
  environment: "sandbox" | "production";
  actor_employee_id: string;
  sale_id?: string | null;
  sale_number?: number | null;
}

export interface SaleDetailPayload {
  found: boolean;
  has_electronic_invoice?: boolean;
  sale?: {
    id: string;
    sale_number: number;
    store_id: string;
    cash_register_id: string | null;
    cash_register_name: string | null;
    cash_session_id: string | null;
    employee_id: string | null;
    employee_name: string | null;
    customer_id: string | null;
    customer_name: string | null;
    status: string | null;
    payment_method: string | null;
    payment_amount: number | null;
    money_received: number | null;
    change_amount: number | null;
    subtotal: number | null;
    discount_total: number | null;
    tax_total: number | null;
    grand_total: number | null;
    currency_code: string | null;
    sale_timezone: string | null;
    is_refund: boolean;
    is_offline: boolean;
    notes: string | null;
    sale_date: string | null;
    created_at: string | null;
    updated_at: string | null;
  };
  items?: Array<{
    id: string;
    product_id: string | null;
    employee_id: string | null;
    name: string | null;
    quantity: number | null;
    measure_unit_code: string | null;
    sale_unit_label: string | null;
    product_kind: string | null;
    unit_price: number | null;
    discount_amount: number | null;
    tax_amount: number | null;
    line_total: number | null;
    created_at: string | null;
  }>;
  fiscal?: {
    electronic_invoice_id: string | null;
    status: string | null;
    reference_code: string | null;
    invoice_number: string | null;
    fiscal_uid: string | null;
    cufe?: string | null;
    created_at: string | null;
    validated_at: string | null;
  } | null;
  fiscal_uid?: string | null;
}

function normalizeSaleDetailPayload(data: any): SaleDetailPayload | null {
  if (!data || typeof data !== "object") return data;

  const topLevelFiscalUid = data.fiscal_uid ?? data.cufe ?? null;
  const fiscal =
    data.fiscal && typeof data.fiscal === "object"
      ? {
          ...data.fiscal,
          fiscal_uid:
            data.fiscal.fiscal_uid ?? data.fiscal.cufe ?? topLevelFiscalUid,
        }
      : data.fiscal;

  return {
    ...data,
    fiscal_uid: topLevelFiscalUid,
    fiscal,
  };
}

export async function getSaleByIdOrNumberAction(
  input: GetSaleByIdOrNumberInput,
): Promise<{ error: PostgrestError | null; data: SaleDetailPayload | null }> {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_sale_by_id_or_number", {
    p_store_id: input.store_id,
    p_environment: input.environment,
    p_sale_id: input.sale_id ?? null,
    p_sale_number: input.sale_number ?? null,
    p_actor_employee_id: input.actor_employee_id,
  });

  if (error) return { error, data: null };
  return { error: null, data: normalizeSaleDetailPayload(data ?? null) };
}
