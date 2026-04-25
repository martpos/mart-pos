import { getFiscalProviderAdapter } from "@/lib/fiscal/providers";
import type { FiscalEnvironment } from "@/lib/fiscal/types";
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

export function isMissingNumberingRange(error: unknown) {
  if (!error) return false;
  const message =
    typeof error === "string"
      ? error
      : error && typeof error === "object" && "message" in error
        ? String((error as any).message ?? "")
        : "";
  return message.includes("FISCAL_NUMBERING_RANGE_NOT_FOUND");
}

export function isPendingDianConflict(error: any) {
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

export async function syncStoreNumberingRangesFromFactus(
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

export async function syncReferenceCatalogsFromFactus(
  environment: FiscalEnvironment,
) {
  const supabase = createServiceSupabase();
  const [municipalitiesResult, tributesResult] = await Promise.allSettled([
    fiscalProvider.getMunicipalitiesCatalog(environment),
    fiscalProvider.getTributesCatalog(environment),
  ]);

  if (
    municipalitiesResult.status === "fulfilled" &&
    municipalitiesResult.value.length > 0
  ) {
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

export function extractValidatedBill(response: any) {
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

export function extractValidatedCreditNote(response: any) {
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

export function summarizeFactusPayload(payload: any) {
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

export async function safeMarkInvoiceFailed(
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

export async function safeMarkCreditNoteFailed(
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
