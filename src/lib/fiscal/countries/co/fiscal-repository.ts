import type {
  FiscalCreditNotePayload,
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";
import { createServiceSupabase } from "@/lib/supabase/service";

export async function createInvoiceDraftRpc(params: {
  storeId: string;
  saleId: string;
  environment: FiscalEnvironment;
  provider: string;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_create_invoice_draft", {
    p_store_id: params.storeId,
    p_sale_id: params.saleId,
    p_environment: params.environment,
    p_provider: params.provider,
  });
}

export async function createCreditNoteDraftRpc(params: {
  storeId: string;
  electronicInvoiceId: string;
  correctionConceptCode: string;
  environment: FiscalEnvironment;
  provider: string;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_create_credit_note_draft", {
    p_store_id: params.storeId,
    p_electronic_invoice_id: params.electronicInvoiceId,
    p_correction_concept_code: params.correctionConceptCode,
    p_environment: params.environment,
    p_provider: params.provider,
  });
}

export async function markInvoiceValidatedRpc(params: {
  invoiceId: string;
  responsePayload: unknown;
  providerDocumentId: number;
  invoiceNumber: string;
  cufe: string;
  pdfUrl?: string | null;
  xmlUrl?: string | null;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_mark_invoice_validated", {
    p_invoice_id: params.invoiceId,
    p_response_payload: params.responsePayload,
    p_provider_document_id: params.providerDocumentId,
    p_invoice_number: params.invoiceNumber,
    p_fiscal_uid: params.cufe,
    p_pdf_url: params.pdfUrl ?? null,
    p_xml_url: params.xmlUrl ?? null,
  });
}

export async function markInvoiceSubmittedRpc(params: {
  invoiceId: string;
  requestPayload: FiscalInvoicePayload;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_mark_invoice_submitted", {
    p_invoice_id: params.invoiceId,
    p_request_payload: params.requestPayload,
  });
}

export async function markCreditNoteSubmittedRpc(params: {
  creditNoteId: string;
  requestPayload: FiscalCreditNotePayload;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_mark_credit_note_submitted", {
    p_credit_note_id: params.creditNoteId,
    p_request_payload: params.requestPayload,
  });
}

export async function markCreditNoteValidatedRpc(params: {
  creditNoteId: string;
  responsePayload: unknown;
  providerCreditNoteId: number;
  creditNoteNumber: string;
  cude: string;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_mark_credit_note_validated", {
    p_credit_note_id: params.creditNoteId,
    p_response_payload: params.responsePayload,
    p_provider_credit_note_id: params.providerCreditNoteId,
    p_credit_note_number: params.creditNoteNumber,
    p_fiscal_uid: params.cude,
    p_pdf_url: null,
    p_xml_url: null,
  });
}

export async function getInvoiceRetryRow(invoiceId: string) {
  const supabase = createServiceSupabase();
  return supabase
    .from("electronic_invoices")
    .select("id, environment, request_payload")
    .eq("id", invoiceId)
    .single();
}
