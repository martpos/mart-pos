"use server";

import { createServer } from "@/lib/supabase/server";
import { createServiceSupabase } from "@/lib/supabase/service";
import { processExistingFiscalInvoice } from "@/lib/fiscal/countries/co/orchestrator";
import { getFiscalProviderAdapter } from "@/lib/fiscal/providers";
import type { FiscalProvider } from "@/lib/fiscal/types";

export type ElectronicInvoiceRow = {
  id: string;
  store_id?: string;
  sale_id: string;
  sale_number?: number | null;
  status: string;
  environment: "sandbox" | "production";
  provider?: FiscalProvider | null;
  reference_code?: string | null;
  invoice_number: string | null;
  fiscal_uid: string | null;
  provider_document_id?: number | string | null;
  numbering_range_id?: number | null;
  provider_numbering_range_id?: number | string | null;
  document_code?: string | null;
  operation_type?: string | null;
  payment_form?: string | null;
  payment_method_code?: string | null;
  sale_payment_method?: string | null;
  sale_employee_name?: string | null;
  cash_register_name?: string | null;
  total_items_quantity?: number | null;
  issue_date?: string | null;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_document?: string | null;
  sale_subtotal?: number | null;
  sale_total?: number | null;
  total_amount?: number | null;
  dian_status?: string | null;
  error_code: string | null;
  error_message: string | null;
  validated_at: string | null;
  pdf_url: string | null;
  xml_url: string | null;
  credit_notes_count?: number | null;
  total_count?: number | null;
  sale_timezone?: string | null;
  created_at?: string;
  updated_at?: string;
};

function normalizeElectronicInvoiceRow(row: any): ElectronicInvoiceRow {
  const fiscalUid = row?.fiscal_uid ?? row?.cufe ?? null;
  return {
    ...row,
    fiscal_uid: fiscalUid,
  };
}

async function assertStoreAccess(storeId: string) {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_store_by_id", {
    p_store_id: storeId,
  });

  if (error || !data) {
    throw new Error("ACCESS_DENIED_INSUFFICIENT_AUTH_ROLE");
  }
}

function resolveProvider(provider?: FiscalProvider | null) {
  return getFiscalProviderAdapter(provider ?? "factus");
}

function shouldRetryElectronicInvoicesWithoutProvider(error: {
  message?: string | null;
} | null) {
  const message = String(error?.message || "").toLowerCase();
  return (
    message.includes("p_provider") ||
    message.includes("provider") ||
    message.includes("function public.get_electronic_invoices")
  );
}

export async function getElectronicInvoicesAction(input: {
  storeId: string;
  environment?: "sandbox" | "production" | null;
  provider?: FiscalProvider | null;
  status?: string | null;
  saleId?: string | null;
  search?: string | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  limit?: number;
  offset?: number;
}) {
  await assertStoreAccess(input.storeId);
  const supabase = await createServer();

  const limit = Math.max(1, Math.min(200, input.limit ?? 50));
  const offset = Math.max(0, input.offset ?? 0);
  const baseParams = {
    p_store_id: input.storeId,
    p_environment: input.environment ?? "sandbox",
    p_status: input.status && input.status !== "all" ? input.status : null,
    p_sale_id: input.saleId ?? null,
    p_search: input.search ?? null,
    p_date_from: input.dateFrom ?? null,
    p_date_to: input.dateTo ?? null,
    p_limit: limit,
    p_offset: offset,
  };

  let { data, error } = await supabase.rpc("get_electronic_invoices", {
    ...baseParams,
    p_provider: input.provider ?? "factus",
  });

  if (error && shouldRetryElectronicInvoicesWithoutProvider(error)) {
    const legacyResponse = await supabase.rpc("get_electronic_invoices", baseParams);
    data = legacyResponse.data;
    error = legacyResponse.error;
  }

  if (error) return { error, data: [] as ElectronicInvoiceRow[] };

  return {
    error: null,
    data: ((data ?? []) as any[]).map(normalizeElectronicInvoiceRow),
  };
}

export async function retryElectronicInvoiceAction(input: {
  storeId: string;
  invoiceId: string;
}) {
  await assertStoreAccess(input.storeId);
  const supabase = createServiceSupabase();
  const { data: invoice, error } = await supabase
    .from("electronic_invoices")
    .select("id,store_id")
    .eq("id", input.invoiceId)
    .eq("store_id", input.storeId)
    .single();

  if (error || !invoice) {
    throw new Error("FISCAL_INVOICE_NOT_FOUND");
  }

  return processExistingFiscalInvoice({ invoiceId: input.invoiceId });
}

export async function downloadElectronicInvoiceFromFactusAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  provider?: FiscalProvider | null;
  invoiceNumber: string;
  format: "pdf" | "xml";
}) {
  await assertStoreAccess(input.storeId);
  if (!input.invoiceNumber?.trim()) {
    throw new Error("FISCAL_INVOICE_NUMBER_MISSING");
  }

  const document = await resolveProvider(input.provider).downloadInvoiceDocument(
    input.environment === "production" ? "production" : "sandbox",
    input.invoiceNumber,
    input.format,
  );

  return {
    fileName: document.fileName,
    mimeType: input.format === "pdf" ? "application/pdf" : "application/xml",
    base64Content: document.base64Content,
  };
}

export const downloadElectronicInvoiceDocumentAction =
  downloadElectronicInvoiceFromFactusAction;

export async function deleteElectronicInvoiceInFactusAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  provider?: FiscalProvider | null;
  referenceCode: string;
  status: string;
}) {
  await assertStoreAccess(input.storeId);
  if (!input.referenceCode?.trim()) {
    throw new Error("FISCAL_INVOICE_REFERENCE_CODE_MISSING");
  }

  if (String(input.status || "").toLowerCase() === "validated") {
    throw new Error("FISCAL_INVOICE_ALREADY_VALIDATED");
  }

  const result = await resolveProvider(input.provider).deleteInvoiceByReference(
    input.environment === "production" ? "production" : "sandbox",
    input.referenceCode,
  );

  return {
    ok: true,
    message: result.message,
  };
}

export const deleteElectronicInvoiceAction =
  deleteElectronicInvoiceInFactusAction;

export async function getElectronicInvoiceFactusDetailAction(input: {
  storeId: string;
  environment: "sandbox" | "production";
  provider?: FiscalProvider | null;
  invoiceNumber: string;
}) {
  await assertStoreAccess(input.storeId);

  if (!input.invoiceNumber?.trim()) {
    throw new Error("FISCAL_INVOICE_NUMBER_MISSING");
  }

  const data = await resolveProvider(input.provider).getInvoiceByNumber(
    input.environment === "production" ? "production" : "sandbox",
    input.invoiceNumber,
  );

  return { data };
}

export const getElectronicInvoiceDetailAction =
  getElectronicInvoiceFactusDetailAction;
