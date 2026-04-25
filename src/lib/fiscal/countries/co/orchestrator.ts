import { getFiscalProviderAdapter } from "@/lib/fiscal/providers";
import {
  FiscalCreditNotePayload,
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";
import {
  extractValidatedBill,
  extractValidatedCreditNote,
  isMissingNumberingRange,
  isPendingDianConflict,
  safeMarkCreditNoteFailed,
  safeMarkInvoiceFailed,
  summarizeFactusPayload,
  syncReferenceCatalogsFromFactus,
  syncStoreNumberingRangesFromFactus,
} from "@/lib/fiscal/countries/co/factus-runtime";
import {
  buildFiscalDraftItems,
  getNestedRecord,
  getSnapshotFiscalValue,
} from "@/lib/fiscal/countries/co/draft-payload";
import {
  createCreditNoteDraftRpc,
  createInvoiceDraftRpc,
  getInvoiceRetryRow,
  markCreditNoteSubmittedRpc,
  markCreditNoteValidatedRpc,
  markInvoiceSubmittedRpc,
  markInvoiceValidatedRpc,
} from "@/lib/fiscal/countries/co/fiscal-repository";
import {
  enrichFiscalPayloadWithMartSaleItems,
  normalizeFactusV1CreditNotePayload,
  normalizeFactusV1InvoicePayload,
} from "@/lib/fiscal/countries/co/payload-utils";
import { runFiscalCreditNoteFlow } from "@/lib/fiscal/countries/co/credit-note-flow";
import { runFiscalInvoiceFlow } from "@/lib/fiscal/countries/co/invoice-flow";
import { runFiscalInvoiceRetryFlow } from "@/lib/fiscal/countries/co/invoice-retry-flow";
import { createServiceSupabase } from "@/lib/supabase/service";
import type { CreateSaleItem } from "@/features/pos/actions/create-sale-pos";

const fiscalProvider = getFiscalProviderAdapter("factus");

async function resolveMunicipalityId(
  input: unknown,
  _environment: FiscalEnvironment,
): Promise<number | undefined> {
  const raw = input === null || input === undefined ? "" : String(input).trim();
  if (!raw) return undefined;
  const asNumber = Number(raw);
  if (!Number.isFinite(asNumber) || asNumber <= 0) return undefined;

  // If the draft already carries a provider municipality id, use it directly.
  // The local cache is only a helper for labels/search, not the source of truth.
  return asNumber;
}

async function resolveTributeId(
  input: unknown,
  fallback: number,
  environment: FiscalEnvironment,
  preferredCode?: string,
): Promise<number> {
  const asNumber = Number(input ?? 0);
  const candidate = Number.isFinite(asNumber) && asNumber > 0 ? asNumber : 0;
  const candidateRaw = String(input ?? "").trim();
  const supabase = createServiceSupabase();
  const findByAny = async (valueNum: number, valueRaw: string) => {
    const byId = await supabase
      .from("fe_tributes")
      .select("id, code")
      .eq("id", valueNum)
      .limit(1)
      .maybeSingle();
    if (byId.data?.id) return byId.data;

    if (valueRaw) {
      const byCode = await supabase
        .from("fe_tributes")
        .select("id, code")
        .eq("code", valueRaw)
        .limit(1)
        .maybeSingle();
      if (byCode.data?.id) return byCode.data;
    }
    return null;
  };

  let found = await findByAny(candidate, candidateRaw);
  if (!found) {
    found = await findByAny(fallback, String(fallback));
  }
  if (!found && preferredCode) {
    const byPreferredCode = await supabase
      .from("fe_tributes")
      .select("id, code")
      .eq("code", preferredCode)
      .limit(1)
      .maybeSingle();
    if (byPreferredCode.data?.id) {
      found = byPreferredCode.data;
    }
  }
  if (!found) {
    try {
      await syncReferenceCatalogsFromFactus(environment);
    } catch (syncError: any) {
      console.warn("[FISCAL][catalog-sync][tribute] failed", {
        environment,
        message: syncError?.message ?? "unknown_error",
      });
    }
    found = await findByAny(candidate, candidateRaw);
    if (!found) {
      found = await findByAny(fallback, String(fallback));
    }
    if (!found && preferredCode) {
      const byPreferredCode = await supabase
        .from("fe_tributes")
        .select("id, code")
        .eq("code", preferredCode)
        .limit(1)
        .maybeSingle();
      if (byPreferredCode.data?.id) {
        found = byPreferredCode.data;
      }
    }
  }
  if (found?.id) return Number(found.id);

  try {
    const remoteTributes = await fiscalProvider.getTributesCatalog(environment);
    const remoteMatch =
      remoteTributes.find((row: any) => {
        const rowId = Number(row?.id ?? 0);
        const rowCode = String(row?.code ?? "").trim();
        return (
          (candidate > 0 && rowId === candidate) ||
          (candidateRaw && rowCode === candidateRaw) ||
          (preferredCode && rowCode === preferredCode)
        );
      }) ??
      remoteTributes.find((row: any) => String(row?.code ?? "").trim() === "01") ??
      null;

    const remoteId = Number(remoteMatch?.id ?? 0);
    if (remoteId > 0) return remoteId;
  } catch (syncError: any) {
    console.warn("[FISCAL][catalog-sync][tribute-remote] failed", {
      environment,
      message: syncError?.message ?? "unknown_error",
    });
  }

  const { data: ivaFallback } = await supabase
    .from("fe_tributes")
    .select("id, code")
    .eq("code", "01")
    .limit(1)
    .maybeSingle();
  if (ivaFallback?.id) return Number(ivaFallback.id);

  const { data: first } = await supabase
    .from("fe_tributes")
    .select("id")
    .order("id", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (first?.id) return Number(first.id);
  return fallback;
}


async function resolveItemTributeId(
  item: any,
  customerTributeId: number,
  environment: FiscalEnvironment,
) {
  const numericTaxRate = Number(item?.tax_rate ?? 0);
  const isExcluded = Boolean(item?.is_excluded) || numericTaxRate <= 0;
  // Factus requires tribute_id=1 (IVA) for ALL invoice line items, including
  // excluded ones. The is_excluded=1 flag already communicates the exclusion;
  // using customerTributeId (e.g. 21 = ZY) on items is rejected by Factus with
  // "El impuesto excluido solo puede ser aplicado al IVA".
  const resolved = 1;
  console.info("[FISCAL][item-tribute] resolved", {
    environment,
    itemName: item?.description ?? item?.name ?? null,
    itemCode: item?.barcode ?? item?.code_reference ?? null,
    itemTaxRate: item?.tax_rate ?? null,
    customerTributeId,
    isExcluded,
    resolvedTributeId: resolved, // always 1 (IVA) — Factus rejects any other value on items
  });
  return resolved;
}


async function readInvoicePayload(
  invoiceId: string,
  environment: FiscalEnvironment,
  preferStoredPayload = true,
) {
  const supabase = createServiceSupabase();
  const { data, error } = await supabase
    .from("electronic_invoices")
    .select(
      "id, request_payload, numbering_range_id, reference_code, payment_form, payment_method_code, operation_type, customer_snapshot, company_snapshot, sale_snapshot",
    )
    .eq("id", invoiceId)
    .single();

  if (error || !data) {
    throw new Error("Unable to load electronic invoice draft payload.");
  }

  const payload = (data as any).request_payload as FiscalInvoicePayload | null;
  if (payload && preferStoredPayload) return payload;

  const { data: itemsData, error: itemsError } = await supabase
    .from("electronic_invoice_items")
    .select("*")
    .eq("electronic_invoice_id", invoiceId)
    .order("line_index", { ascending: true });

  if (itemsError || !Array.isArray(itemsData) || itemsData.length === 0) {
    throw new Error("Invoice request_payload is missing in electronic_invoices.");
  }

  const customer = ((data as any).customer_snapshot ?? {}) as Record<
    string,
    unknown
  >;
  const company = ((data as any).company_snapshot ?? {}) as Record<
    string,
    unknown
  >;
  const sale = ((data as any).sale_snapshot ?? {}) as Record<string, unknown>;
  const establishmentMunicipalityId = await resolveMunicipalityId(
    getSnapshotFiscalValue(company, "municipality_id"),
    environment,
  );
  const customerMunicipalityId = await resolveMunicipalityId(
    getSnapshotFiscalValue(customer, "municipality_id"),
    environment,
  );
  const rawCustomerTributeId = Number(
    getSnapshotFiscalValue(customer, "tribute_id") ?? 0,
  );
  const customerTributeId =
    rawCustomerTributeId > 0 && rawCustomerTributeId !== 1
      ? rawCustomerTributeId
      : 21;

  const salePaymentMethod = String(sale.payment_method ?? "").toLowerCase();
  const paymentMethodCode =
    salePaymentMethod === "card"
      ? "48"
      : String((data as any).payment_method_code ?? "10");

  return {
    numbering_range_id: Number((data as any).numbering_range_id),
    reference_code: String((data as any).reference_code ?? ""),
    payment_form: String((data as any).payment_form ?? "1"),
    payment_method_code: paymentMethodCode,
    operation_type: String((data as any).operation_type ?? "10"),
    send_email: true,
    establishment: {
      name: String(company.legal_name ?? company.commercial_name ?? ""),
      address: String(company.address ?? ""),
      phone_number: String(company.phone ?? ""),
      email: String(company.email ?? ""),
      municipality_id: establishmentMunicipalityId,
    },
    customer: {
      identification_document_id:
        Number(
          getSnapshotFiscalValue(customer, "identification_document_id") ?? 0,
        ) || undefined,
      identification: String(
        customer.identification ?? customer.tax_id ?? "222222222222",
      ),
      dv:
        getSnapshotFiscalValue(customer, "dv") === null ||
        getSnapshotFiscalValue(customer, "dv") === undefined
          ? null
          : String(getSnapshotFiscalValue(customer, "dv")),
      company: String(customer.company ?? customer.legal_name ?? ""),
      trade_name: String(customer.trade_name ?? customer.trade_name ?? ""),
      names: String(customer.names ?? customer.full_name ?? ""),
      address: String(customer.address ?? ""),
      email: String(customer.billing_email ?? customer.email ?? ""),
      phone: String(customer.billing_phone ?? customer.phone ?? ""),
      legal_organization_id:
        Number(customer.legal_organization_id ?? 0) ||
        (String(getSnapshotFiscalValue(customer, "organization_type_id")) === "1"
          ? 1
          : 2),
      tribute_id: customerTributeId,
      municipality_id: customerMunicipalityId,
    },
    items: await buildFiscalDraftItems(
      itemsData,
      customerTributeId,
      environment,
      resolveItemTributeId,
    ),
  } satisfies FiscalInvoicePayload;
}

async function readCreditNotePayload(
  creditNoteId: string,
  environment: FiscalEnvironment,
  preferStoredPayload = true,
) {
  const supabase = createServiceSupabase();
  const { data, error } = await supabase
    .from("electronic_credit_notes")
    .select(
      "id, request_payload, numbering_range_id, correction_concept_code, customization_id, bill_id, reference_code, payment_method_code, customer_snapshot, company_snapshot",
    )
    .eq("id", creditNoteId)
    .single();

  if (error || !data) {
    throw new Error("Unable to load electronic credit note draft payload.");
  }

  const payload = (data as any).request_payload as FiscalCreditNotePayload | null;
  if (payload && preferStoredPayload) return payload;

  const { data: itemsData, error: itemsError } = await supabase
    .from("electronic_credit_note_items")
    .select("*")
    .eq("electronic_credit_note_id", creditNoteId)
    .order("line_index", { ascending: true });

  if (itemsError || !Array.isArray(itemsData) || itemsData.length === 0) {
    throw new Error(
      "Credit note request_payload is missing in electronic_credit_notes.",
    );
  }

  const customer = ((data as any).customer_snapshot ?? {}) as Record<
    string,
    unknown
  >;
  const company = ((data as any).company_snapshot ?? {}) as Record<
    string,
    unknown
  >;
  const establishmentMunicipalityId = await resolveMunicipalityId(
    getSnapshotFiscalValue(company, "municipality_id"),
    environment,
  );
  const customerMunicipalityId = await resolveMunicipalityId(
    getSnapshotFiscalValue(customer, "municipality_id"),
    environment,
  );
  const rawCustomerTributeId = Number(
    getSnapshotFiscalValue(customer, "tribute_id") ?? 0,
  );
  const customerTributeId =
    rawCustomerTributeId > 0 && rawCustomerTributeId !== 1
      ? rawCustomerTributeId
      : 21;

  return {
    numbering_range_id: Number((data as any).numbering_range_id),
    correction_concept_code: String((data as any).correction_concept_code ?? ""),
    customization_id: String((data as any).customization_id ?? "20"),
    bill_id: Number((data as any).bill_id ?? 0) || undefined,
    reference_code: String((data as any).reference_code ?? ""),
    payment_method_code: String((data as any).payment_method_code ?? "10"),
    send_email: true,
    establishment: {
      name: String(company.legal_name ?? company.commercial_name ?? ""),
      address: String(company.address ?? ""),
      phone_number: String(company.phone ?? ""),
      email: String(company.email ?? ""),
      municipality_id: establishmentMunicipalityId,
    },
    customer: {
      identification_document_id:
        Number(
          getSnapshotFiscalValue(customer, "identification_document_id") ?? 0,
        ) || undefined,
      identification: String(
        customer.identification ?? customer.tax_id ?? "222222222222",
      ),
      dv:
        getSnapshotFiscalValue(customer, "dv") === null ||
        getSnapshotFiscalValue(customer, "dv") === undefined
          ? null
          : String(getSnapshotFiscalValue(customer, "dv")),
      company: String(customer.company ?? customer.legal_name ?? ""),
      trade_name: String(customer.trade_name ?? customer.trade_name ?? ""),
      names: String(customer.names ?? customer.full_name ?? ""),
      address: String(customer.address ?? ""),
      email: String(customer.billing_email ?? customer.email ?? ""),
      phone: String(customer.billing_phone ?? customer.phone ?? ""),
      legal_organization_id:
        Number(customer.legal_organization_id ?? 0) ||
        (String(getSnapshotFiscalValue(customer, "organization_type_id")) === "1"
          ? 1
          : 2),
      tribute_id: customerTributeId,
      municipality_id: customerMunicipalityId,
    },
    items: await buildFiscalDraftItems(
      itemsData,
      customerTributeId,
      environment,
      resolveItemTributeId,
    ),
  } satisfies FiscalCreditNotePayload;
}

export async function processFiscalInvoiceForSale(input: {
  storeId: string;
  saleId: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalInvoicePayload | null;
  saleItemsOverride?: CreateSaleItem[] | null;
}) {
  return runFiscalInvoiceFlow({
    storeId: input.storeId,
    saleId: input.saleId,
    environment: input.environment ?? "sandbox",
    provider: fiscalProvider,
    requestPayloadOverride: input.requestPayloadOverride,
    saleItemsOverride: input.saleItemsOverride,
    readInvoicePayload,
  });
}

export async function processFiscalCreditNote(input: {
  storeId: string;
  electronicInvoiceId: string;
  correctionConceptCode: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalCreditNotePayload | null;
}) {
  return runFiscalCreditNoteFlow({
    storeId: input.storeId,
    electronicInvoiceId: input.electronicInvoiceId,
    correctionConceptCode: input.correctionConceptCode,
    environment: input.environment ?? "sandbox",
    provider: fiscalProvider,
    requestPayloadOverride: input.requestPayloadOverride,
    readCreditNotePayload,
  });
}

export async function processExistingFiscalInvoice(input: {
  invoiceId: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalInvoicePayload | null;
}) {
  return runFiscalInvoiceRetryFlow({
    invoiceId: input.invoiceId,
    environment: input.environment,
    provider: fiscalProvider,
    requestPayloadOverride: input.requestPayloadOverride,
    readInvoicePayload,
  });
}
