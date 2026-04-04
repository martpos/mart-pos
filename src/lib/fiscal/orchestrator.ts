import { getFiscalProviderAdapter } from "@/lib/fiscal/providers";
import {
  FiscalCreditNotePayload,
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";
import { createServiceSupabase } from "@/lib/supabase/service";

const fiscalProvider = getFiscalProviderAdapter("factus");

function parseDocumentTypeCode(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim().toLowerCase();
  if (!raw) return null;
  if (raw === "21" || raw.includes("factura")) return "21";
  if (raw === "22" || raw.includes("nota") || raw.includes("credit")) return "22";
  return null;
}

function isMissingNumberingRange(error: unknown) {
  if (!error) return false;
  const message =
    typeof error === "string"
      ? error
      : error && typeof error === "object" && "message" in error
        ? String((error as any).message ?? "")
        : "";
  return message.includes("FISCAL_NUMBERING_RANGE_NOT_FOUND");
}

function isPendingDianConflict(error: any) {
  const message = String(error?.message ?? "").toLowerCase();
  const payloadStatus = String(error?.factusPayload?.status ?? "").toLowerCase();
  return (
    message.includes("pendiente por enviar a la dian") ||
    (payloadStatus === "conflict" &&
      String(error?.factusPayload?.message ?? "")
        .toLowerCase()
        .includes("pendiente por enviar a la dian"))
  );
}

async function syncStoreNumberingRangesFromFactus(
  storeId: string,
  environment: FiscalEnvironment,
) {
  const supabase = createServiceSupabase();
  const remoteRanges = await fiscalProvider.getNumberingRanges(environment, {
    isActive: true,
  });

  const rows = remoteRanges
    .map((range) => {
      const providerNumberingRangeId = Number(
        range?.id ??
          range?.numbering_range_id ??
          range?.provider_numbering_range_id,
      );
      if (
        !Number.isFinite(providerNumberingRangeId) ||
        providerNumberingRangeId <= 0
      ) {
        return null;
      }

      const docCode = parseDocumentTypeCode(
        range?.document_type_code ?? range?.document ?? range?.document_type,
      );
      if (!docCode) return null;

      return {
        store_id: storeId,
        provider: "factus",
        environment,
        provider_numbering_range_id: providerNumberingRangeId,
        document_type_code: docCode,
        prefix: range?.prefix ? String(range.prefix) : null,
        from_number:
          range?.from_number !== undefined && range?.from_number !== null
            ? Number(range.from_number)
            : null,
        to_number:
          range?.to_number !== undefined && range?.to_number !== null
            ? Number(range.to_number)
            : null,
        current_number:
          range?.current_number !== undefined && range?.current_number !== null
            ? Number(range.current_number)
            : null,
        resolution_number: range?.resolution_number
          ? String(range.resolution_number)
          : null,
        technical_key: range?.technical_key ? String(range.technical_key) : null,
        valid_from: range?.valid_from ? String(range.valid_from) : null,
        valid_until: range?.valid_until ? String(range.valid_until) : null,
        is_active:
          typeof range?.is_active === "boolean"
            ? range.is_active
            : String(range?.is_active ?? "1") === "1",
        raw_data: range,
      };
    })
    .filter(Boolean);

  if (rows.length === 0) {
    throw new Error("Provider returned no active numbering ranges.");
  }

  const { error } = await supabase
    .from("store_numbering_ranges")
    .upsert(rows as any, {
      onConflict: "store_id,provider,environment,provider_numbering_range_id",
    });

  if (error) {
    throw error;
  }

  return rows.length;
}

async function syncReferenceCatalogsFromFactus(environment: FiscalEnvironment) {
  const supabase = createServiceSupabase();
  const [municipalitiesResult, tributesResult] = await Promise.allSettled([
    fiscalProvider.getMunicipalitiesCatalog(environment),
    fiscalProvider.getTributesCatalog(environment),
  ]);

  if (municipalitiesResult.status === "fulfilled" && municipalitiesResult.value.length > 0) {
    await supabase.rpc("upsert_fe_municipalities", {
      p_country_code: "CO",
      p_rows: municipalitiesResult.value,
    });
  }
  if (tributesResult.status === "fulfilled" && tributesResult.value.length > 0) {
    await supabase.rpc("upsert_fe_tributes", {
      p_rows: tributesResult.value,
    });
  }
}

async function createInvoiceDraftRpc(params: {
  storeId: string;
  saleId: string;
  environment: FiscalEnvironment;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_create_invoice_draft", {
    p_store_id: params.storeId,
    p_sale_id: params.saleId,
    p_environment: params.environment,
    p_provider: fiscalProvider.provider,
  });
}

async function createCreditNoteDraftRpc(params: {
  storeId: string;
  electronicInvoiceId: string;
  correctionConceptCode: string;
  environment: FiscalEnvironment;
}) {
  const supabase = createServiceSupabase();
  return supabase.rpc("fiscal_create_credit_note_draft", {
    p_store_id: params.storeId,
    p_electronic_invoice_id: params.electronicInvoiceId,
    p_correction_concept_code: params.correctionConceptCode,
    p_environment: params.environment,
    p_provider: fiscalProvider.provider,
  });
}

async function markInvoiceValidatedRpc(params: {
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
    p_cufe: params.cufe,
    p_pdf_url: params.pdfUrl ?? null,
    p_xml_url: params.xmlUrl ?? null,
  });
}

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

function extractValidatedBill(response: any) {
  const bill = response?.data?.bill ?? response?.bill ?? null;
  const billId = bill?.id ?? response?.data?.id ?? null;
  const invoiceNumber = bill?.number ?? response?.data?.number ?? null;
  const cufe = bill?.cufe ?? response?.data?.cufe ?? null;

  if (!billId || !invoiceNumber || !cufe) {
    const error = new Error(
      "Factus response did not include required bill id/number/cufe.",
    );
    (error as any).factusPayload = response;
    throw error;
  }

  return {
    billId: Number(billId),
    invoiceNumber: String(invoiceNumber),
    cufe: String(cufe),
  };
}

function extractValidatedCreditNote(response: any) {
  const creditNote =
    response?.data?.credit_note ?? response?.credit_note ?? null;
  const creditNoteId = creditNote?.id ?? response?.data?.id ?? null;
  const creditNoteNumber = creditNote?.number ?? response?.data?.number ?? null;
  const cude = creditNote?.cude ?? response?.data?.cude ?? null;

  if (!creditNoteId || !creditNoteNumber || !cude) {
    const error = new Error(
      "Factus response did not include required credit note id/number/cude.",
    );
    (error as any).factusPayload = response;
    throw error;
  }

  return {
    creditNoteId: Number(creditNoteId),
    creditNoteNumber: String(creditNoteNumber),
    cude: String(cude),
  };
}

function summarizeFactusPayload(payload: any) {
  if (!payload || typeof payload !== "object") return null;
  const errors = Array.isArray(payload?.errors) ? payload.errors : [];
  return {
    status: payload?.status ?? null,
    message: payload?.message ?? null,
    keys: Object.keys(payload),
    raw:
      typeof payload === "object"
        ? JSON.stringify(payload).slice(0, 1200)
        : String(payload),
    errors: errors.slice(0, 5).map((item: any) => ({
      code: item?.code ?? null,
      message: item?.message ?? null,
      detail: item?.detail ?? null,
      field: item?.field ?? null,
    })),
  };
}

async function safeMarkInvoiceFailed(
  invoiceId: string,
  code: string,
  message: string,
  payload: any = null,
) {
  const supabase = createServiceSupabase();
  await supabase.rpc("fiscal_mark_invoice_failed", {
    p_invoice_id: invoiceId,
    p_error_code: code,
    p_error_message: message,
    p_response_payload: payload,
  });
}

async function safeMarkCreditNoteFailed(
  creditNoteId: string,
  code: string,
  message: string,
  payload: any = null,
) {
  const supabase = createServiceSupabase();
  await supabase.rpc("fiscal_mark_credit_note_failed", {
    p_credit_note_id: creditNoteId,
    p_error_code: code,
    p_error_message: message,
    p_response_payload: payload,
  });
}

function getNestedRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, unknown>;
}

function getSnapshotFiscalValue(
  snapshot: Record<string, unknown>,
  key: string,
): unknown {
  if (snapshot[key] !== undefined && snapshot[key] !== null) {
    return snapshot[key];
  }

  const countryFiscalData = getNestedRecord(snapshot.country_fiscal_data);
  return countryFiscalData[key];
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

  const toGrossPrice = (price: number, taxRate: number) => {
    if (!Number.isFinite(price) || price <= 0) return 1;
    if (!Number.isFinite(taxRate) || taxRate <= 0) return price;
    const gross = price * (1 + taxRate / 100);
    return Number(gross.toFixed(2));
  };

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
    items: await Promise.all(
      itemsData.map(async (item: any) => {
        const rawPrice = Number(item.price ?? 0);
        const taxRate = Number(item.tax_rate ?? 0);
        const normalizedPrice = Math.max(1, toGrossPrice(rawPrice, taxRate));
        return {
        code_reference: String(item.barcode ?? item.code_reference ?? "ITEM"),
        name: String(item.description ?? "Item"),
        quantity: Number(item.quantity ?? 1),
        discount_rate: Number(item.discount_rate ?? 0),
        price: normalizedPrice,
        tax_rate: String(item.tax_rate ?? "0"),
        unit_measure_id: Number(item.unit_measure_id ?? 70),
        standard_code_id: Number(item.standard_code_id ?? 1),
        is_excluded: item.is_excluded || taxRate <= 0 ? 1 : 0,
        tribute_id: await resolveItemTributeId(
          item,
          customerTributeId,
          environment,
        ),
        withholding_taxes: Array.isArray(item.withholding_taxes)
          ? item.withholding_taxes
          : [],
      };
      }),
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
  const toGrossPrice = (price: number, taxRate: number) => {
    if (!Number.isFinite(price) || price <= 0) return 1;
    if (!Number.isFinite(taxRate) || taxRate <= 0) return price;
    const gross = price * (1 + taxRate / 100);
    return Number(gross.toFixed(2));
  };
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
    items: await Promise.all(
      itemsData.map(async (item: any) => {
        const rawPrice = Number(item.price ?? 0);
        const taxRate = Number(item.tax_rate ?? 0);
        const normalizedPrice = Math.max(1, toGrossPrice(rawPrice, taxRate));
        return {
        code_reference: String(item.barcode ?? item.code_reference ?? "ITEM"),
        name: String(item.description ?? "Item"),
        quantity: Number(item.quantity ?? 1),
        discount_rate: Number(item.discount_rate ?? 0),
        price: normalizedPrice,
        tax_rate: String(item.tax_rate ?? "0"),
        unit_measure_id: Number(item.unit_measure_id ?? 70),
        standard_code_id: Number(item.standard_code_id ?? 1),
        is_excluded: item.is_excluded || taxRate <= 0 ? 1 : 0,
        tribute_id: await resolveItemTributeId(
          item,
          customerTributeId,
          environment,
        ),
        withholding_taxes: Array.isArray(item.withholding_taxes)
          ? item.withholding_taxes
          : [],
      };
      }),
    ),
  } satisfies FiscalCreditNotePayload;
}

export async function processFiscalInvoiceForSale(input: {
  storeId: string;
  saleId: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalInvoicePayload | null;
}) {
  const environment = input.environment ?? "sandbox";
  const supabase = createServiceSupabase();
  console.info("[FISCAL][invoice] start", {
    storeId: input.storeId,
    saleId: input.saleId,
    environment,
    overridePayload: Boolean(input.requestPayloadOverride),
  });

  let draft = await createInvoiceDraftRpc({
    storeId: input.storeId,
    saleId: input.saleId,
    environment,
  });
  console.info("[FISCAL][invoice] draft rpc", {
    hasError: Boolean(draft.error),
    errorCode: draft.error?.code,
    errorMessage: draft.error?.message,
    draftId: draft.data ? String(draft.data) : null,
  });

  if (draft.error && isMissingNumberingRange(draft.error)) {
    try {
      const synced = await syncStoreNumberingRangesFromFactus(
        input.storeId,
        environment,
      );
      console.info("[FISCAL][invoice] numbering ranges synced", {
        storeId: input.storeId,
        environment,
        synced,
      });
      draft = await createInvoiceDraftRpc({
        storeId: input.storeId,
        saleId: input.saleId,
        environment,
      });
      console.info("[FISCAL][invoice] draft retry rpc", {
        hasError: Boolean(draft.error),
        errorCode: draft.error?.code,
        errorMessage: draft.error?.message,
        draftId: draft.data ? String(draft.data) : null,
      });
    } catch (syncError: any) {
      console.error("[FISCAL][invoice] numbering sync failed", {
        storeId: input.storeId,
        environment,
        message: syncError?.message ?? "unknown_error",
      });
    }
  }

  if (draft.error || !draft.data) {
    throw draft.error ?? new Error("Unable to create fiscal invoice draft.");
  }

  const invoiceId = String(draft.data);
  try {
    const requestPayload =
      input.requestPayloadOverride ??
      (await readInvoicePayload(invoiceId, environment, false));
    console.info("[FISCAL][invoice] payload summary", {
      invoiceId,
      numbering_range_id: requestPayload.numbering_range_id,
      reference_code: requestPayload.reference_code,
      payment_form: requestPayload.payment_form,
      payment_method_code: requestPayload.payment_method_code,
      operation_type: requestPayload.operation_type,
      customer_identification_document_id:
        requestPayload.customer?.identification_document_id,
      customer_identification: requestPayload.customer?.identification,
      customer_tribute_id: requestPayload.customer?.tribute_id,
      customer_municipality_id: requestPayload.customer?.municipality_id,
      items_count: Array.isArray(requestPayload.items)
        ? requestPayload.items.length
        : 0,
      first_item:
        Array.isArray(requestPayload.items) && requestPayload.items.length > 0
          ? requestPayload.items[0]
          : null,
    });
    console.info("[FISCAL][invoice] payload ready", {
      invoiceId,
      fromOverride: Boolean(input.requestPayloadOverride),
    });

    const submitted = await supabase.rpc("fiscal_mark_invoice_submitted", {
      p_invoice_id: invoiceId,
      p_request_payload: requestPayload,
    });
    console.info("[FISCAL][invoice] mark submitted", {
      invoiceId,
      hasError: Boolean(submitted.error),
      errorCode: submitted.error?.code,
      errorMessage: submitted.error?.message,
    });
    if (submitted.error) {
      throw submitted.error;
    }

    const factusResponse = await fiscalProvider.submitInvoice(
      environment,
      requestPayload,
    );
    console.info("[FISCAL][invoice] factus response received", {
      invoiceId,
    });
    const validatedBill = extractValidatedBill(factusResponse);

    const validated = await markInvoiceValidatedRpc({
      invoiceId,
      responsePayload: factusResponse,
      providerDocumentId: validatedBill.billId,
      invoiceNumber: validatedBill.invoiceNumber,
      cufe: validatedBill.cufe,
    });
    console.info("[FISCAL][invoice] mark validated", {
      invoiceId,
      hasError: Boolean(validated.error),
      errorCode: validated.error?.code,
      errorMessage: validated.error?.message,
      providerDocumentId: validatedBill.billId,
      invoiceNumber: validatedBill.invoiceNumber,
    });
    if (validated.error) {
      throw validated.error;
    }

    return {
      invoiceId,
      providerDocumentId: validatedBill.billId,
      invoiceNumber: validatedBill.invoiceNumber,
      cufe: validatedBill.cufe,
      response: factusResponse,
    };
  } catch (error: any) {
    const normalized = fiscalProvider.normalizeError(error);
    const factusSummary = summarizeFactusPayload(error?.factusPayload);
    if (isPendingDianConflict(error)) {
      console.warn("[FISCAL][invoice] pending dian conflict", {
        invoiceId,
        message: normalized.message,
      });
      throw Object.assign(new Error(normalized.message), {
        code: "FACTUS_DIAN_PENDING",
        factusPayload: error?.factusPayload ?? null,
      });
    }
    console.error("[FISCAL][invoice] failed", {
      invoiceId,
      code: normalized.code,
      message: normalized.message,
      factus: factusSummary,
    });
    await safeMarkInvoiceFailed(
      invoiceId,
      normalized.code,
      normalized.message,
      error?.factusPayload ?? null,
    );
    throw error;
  }
}

export async function processFiscalCreditNote(input: {
  storeId: string;
  electronicInvoiceId: string;
  correctionConceptCode: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalCreditNotePayload | null;
}) {
  const environment = input.environment ?? "sandbox";
  const supabase = createServiceSupabase();
  console.info("[FISCAL][credit-note] start", {
    storeId: input.storeId,
    electronicInvoiceId: input.electronicInvoiceId,
    correctionConceptCode: input.correctionConceptCode,
    environment,
    overridePayload: Boolean(input.requestPayloadOverride),
  });

  let draft = await createCreditNoteDraftRpc({
    storeId: input.storeId,
    electronicInvoiceId: input.electronicInvoiceId,
    correctionConceptCode: input.correctionConceptCode,
    environment,
  });
  console.info("[FISCAL][credit-note] draft rpc", {
    hasError: Boolean(draft.error),
    errorCode: draft.error?.code,
    errorMessage: draft.error?.message,
    draftId: draft.data ? String(draft.data) : null,
  });

  if (draft.error && isMissingNumberingRange(draft.error)) {
    try {
      const synced = await syncStoreNumberingRangesFromFactus(
        input.storeId,
        environment,
      );
      console.info("[FISCAL][credit-note] numbering ranges synced", {
        storeId: input.storeId,
        environment,
        synced,
      });
      draft = await createCreditNoteDraftRpc({
        storeId: input.storeId,
        electronicInvoiceId: input.electronicInvoiceId,
        correctionConceptCode: input.correctionConceptCode,
        environment,
      });
      console.info("[FISCAL][credit-note] draft retry rpc", {
        hasError: Boolean(draft.error),
        errorCode: draft.error?.code,
        errorMessage: draft.error?.message,
        draftId: draft.data ? String(draft.data) : null,
      });
    } catch (syncError: any) {
      console.error("[FISCAL][credit-note] numbering sync failed", {
        storeId: input.storeId,
        environment,
        message: syncError?.message ?? "unknown_error",
      });
    }
  }

  if (draft.error || !draft.data) {
    throw draft.error ?? new Error("Unable to create fiscal credit note draft.");
  }

  const creditNoteId = String(draft.data);
  try {
    const requestPayload =
      input.requestPayloadOverride ??
      (await readCreditNotePayload(creditNoteId, environment, false));
    console.info("[FISCAL][credit-note] payload ready", {
      creditNoteId,
      fromOverride: Boolean(input.requestPayloadOverride),
    });

    const submitted = await supabase.rpc("fiscal_mark_credit_note_submitted", {
      p_credit_note_id: creditNoteId,
      p_request_payload: requestPayload,
    });
    console.info("[FISCAL][credit-note] mark submitted", {
      creditNoteId,
      hasError: Boolean(submitted.error),
      errorCode: submitted.error?.code,
      errorMessage: submitted.error?.message,
    });
    if (submitted.error) {
      throw submitted.error;
    }

    const factusResponse = await fiscalProvider.submitCreditNote(
      environment,
      requestPayload,
    );
    const validatedCreditNote = extractValidatedCreditNote(factusResponse);

    const validated = await supabase.rpc("fiscal_mark_credit_note_validated", {
      p_credit_note_id: creditNoteId,
      p_response_payload: factusResponse,
      p_provider_credit_note_id: validatedCreditNote.creditNoteId,
      p_credit_note_number: validatedCreditNote.creditNoteNumber,
      p_cude: validatedCreditNote.cude,
      p_pdf_url: null,
      p_xml_url: null,
    });
    console.info("[FISCAL][credit-note] mark validated", {
      creditNoteId,
      hasError: Boolean(validated.error),
      errorCode: validated.error?.code,
      errorMessage: validated.error?.message,
      providerCreditNoteId: validatedCreditNote.creditNoteId,
      creditNoteNumber: validatedCreditNote.creditNoteNumber,
    });
    if (validated.error) {
      throw validated.error;
    }

    return {
      creditNoteId,
      providerCreditNoteId: validatedCreditNote.creditNoteId,
      creditNoteNumber: validatedCreditNote.creditNoteNumber,
      cude: validatedCreditNote.cude,
      response: factusResponse,
    };
  } catch (error: any) {
    const normalized = fiscalProvider.normalizeError(error);
    const factusSummary = summarizeFactusPayload(error?.factusPayload);
    console.error("[FISCAL][credit-note] failed", {
      creditNoteId,
      code: normalized.code,
      message: normalized.message,
      factus: factusSummary,
    });
    await safeMarkCreditNoteFailed(
      creditNoteId,
      normalized.code,
      normalized.message,
      error?.factusPayload ?? null,
    );
    throw error;
  }
}

export async function processExistingFiscalInvoice(input: {
  invoiceId: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalInvoicePayload | null;
}) {
  const supabase = createServiceSupabase();
  console.info("[FISCAL][invoice-retry] start", {
    invoiceId: input.invoiceId,
    environment: input.environment ?? null,
    overridePayload: Boolean(input.requestPayloadOverride),
  });
  const { data, error } = await supabase
    .from("electronic_invoices")
    .select("id, environment, request_payload")
    .eq("id", input.invoiceId)
    .single();

  if (error || !data) {
    throw new Error("Unable to load electronic invoice for retry.");
  }

  const invoiceId = String((data as any).id);
  const environment =
    input.environment ??
    (((data as any).environment as FiscalEnvironment | null) ?? "sandbox");

  try {
    const requestPayload =
      input.requestPayloadOverride ??
      (await readInvoicePayload(invoiceId, environment, false));

    const submitted = await supabase.rpc("fiscal_mark_invoice_submitted", {
      p_invoice_id: invoiceId,
      p_request_payload: requestPayload,
    });
    console.info("[FISCAL][invoice-retry] mark submitted", {
      invoiceId,
      hasError: Boolean(submitted.error),
      errorCode: submitted.error?.code,
      errorMessage: submitted.error?.message,
    });
    if (submitted.error) {
      throw submitted.error;
    }

    console.info("[FISCAL][invoice-retry] payload debug", {
      invoiceId,
      establishmentMunicipalityId:
        requestPayload.establishment?.municipality_id ?? null,
      customerTributeId: requestPayload.customer?.tribute_id ?? null,
      firstItemTributeId:
        Array.isArray(requestPayload.items) && requestPayload.items.length > 0
          ? requestPayload.items[0]?.tribute_id ?? null
          : null,
      firstItem:
        Array.isArray(requestPayload.items) && requestPayload.items.length > 0
          ? requestPayload.items[0]
          : null,
    });

    const factusResponse = await fiscalProvider.submitInvoice(
      environment,
      requestPayload,
    );
    const validatedBill = extractValidatedBill(factusResponse);

    const validated = await markInvoiceValidatedRpc({
      invoiceId,
      responsePayload: factusResponse,
      providerDocumentId: validatedBill.billId,
      invoiceNumber: validatedBill.invoiceNumber,
      cufe: validatedBill.cufe,
    });
    console.info("[FISCAL][invoice-retry] mark validated", {
      invoiceId,
      hasError: Boolean(validated.error),
      errorCode: validated.error?.code,
      errorMessage: validated.error?.message,
      providerDocumentId: validatedBill.billId,
      invoiceNumber: validatedBill.invoiceNumber,
    });
    if (validated.error) {
      throw validated.error;
    }

    return {
      invoiceId,
      providerDocumentId: validatedBill.billId,
      invoiceNumber: validatedBill.invoiceNumber,
      cufe: validatedBill.cufe,
      response: factusResponse,
    };
  } catch (error: any) {
    const normalized = fiscalProvider.normalizeError(error);
    const factusSummary = summarizeFactusPayload(error?.factusPayload);
    if (isPendingDianConflict(error)) {
      console.warn("[FISCAL][invoice-retry] pending dian conflict", {
        invoiceId,
        message: normalized.message,
      });
      throw Object.assign(new Error(normalized.message), {
        code: "FACTUS_DIAN_PENDING",
        factusPayload: error?.factusPayload ?? null,
      });
    }
    console.error("[FISCAL][invoice-retry] failed", {
      invoiceId,
      code: normalized.code,
      message: normalized.message,
      factus: factusSummary,
    });
    await safeMarkInvoiceFailed(
      invoiceId,
      normalized.code,
      normalized.message,
      error?.factusPayload ?? null,
    );
    throw error;
  }
}
