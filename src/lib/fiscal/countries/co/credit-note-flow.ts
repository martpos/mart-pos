import {
  createCreditNoteDraftRpc,
  markCreditNoteSubmittedRpc,
  markCreditNoteValidatedRpc,
} from "@/lib/fiscal/countries/co/fiscal-repository";
import {
  extractValidatedCreditNote,
  isMissingNumberingRange,
  safeMarkCreditNoteFailed,
  summarizeFactusPayload,
  syncStoreNumberingRangesFromFactus,
} from "@/lib/fiscal/countries/co/factus-runtime";
import { normalizeFactusV1CreditNotePayload } from "@/lib/fiscal/countries/co/payload-utils";
import type { FiscalProviderAdapter } from "@/lib/fiscal/provider-adapter";
import type {
  FiscalCreditNotePayload,
  FiscalEnvironment,
} from "@/lib/fiscal/types";

export async function runFiscalCreditNoteFlow(input: {
  storeId: string;
  electronicInvoiceId: string;
  correctionConceptCode: string;
  environment: FiscalEnvironment;
  provider: FiscalProviderAdapter;
  observation?: string | null;
  requestPayloadOverride?: FiscalCreditNotePayload | null;
  readCreditNotePayload: (
    creditNoteId: string,
    environment: FiscalEnvironment,
    preferStoredPayload?: boolean,
  ) => Promise<FiscalCreditNotePayload>;
}) {
  console.info("[FISCAL][credit-note] start", {
    storeId: input.storeId,
    electronicInvoiceId: input.electronicInvoiceId,
    correctionConceptCode: input.correctionConceptCode,
    environment: input.environment,
    hasObservation: Boolean(String(input.observation ?? "").trim()),
    overridePayload: Boolean(input.requestPayloadOverride),
  });

  let draft = await createCreditNoteDraftRpc({
    storeId: input.storeId,
    electronicInvoiceId: input.electronicInvoiceId,
    correctionConceptCode: input.correctionConceptCode,
    environment: input.environment,
    provider: input.provider.provider,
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
        input.environment,
      );
      console.info("[FISCAL][credit-note] numbering ranges synced", {
        storeId: input.storeId,
        environment: input.environment,
        synced,
      });
      draft = await createCreditNoteDraftRpc({
        storeId: input.storeId,
        electronicInvoiceId: input.electronicInvoiceId,
        correctionConceptCode: input.correctionConceptCode,
        environment: input.environment,
        provider: input.provider.provider,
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
        environment: input.environment,
        message: syncError?.message ?? "unknown_error",
      });
    }
  }

  if (draft.error || !draft.data) {
    throw draft.error ?? new Error("Unable to create fiscal credit note draft.");
  }

  const creditNoteId = String(draft.data);

  try {
    const basePayload =
      input.requestPayloadOverride ??
      (await input.readCreditNotePayload(creditNoteId, input.environment, false));
    const requestPayload = normalizeFactusV1CreditNotePayload({
      ...basePayload,
      observation:
        String(input.observation ?? "").trim() || basePayload.observation,
    });
    console.info("[FISCAL][credit-note] payload ready", {
      creditNoteId,
      fromOverride: Boolean(input.requestPayloadOverride),
    });

    const submitted = await markCreditNoteSubmittedRpc({
      creditNoteId,
      requestPayload,
    });
    console.info("[FISCAL][credit-note] mark submitted", {
      creditNoteId,
      hasError: Boolean(submitted.error),
      errorCode: submitted.error?.code,
      errorMessage: submitted.error?.message,
    });
    if (submitted.error) throw submitted.error;

    const factusResponse = await input.provider.submitCreditNote(
      input.environment,
      requestPayload,
    );
    const validatedCreditNote = extractValidatedCreditNote(factusResponse);

    const validated = await markCreditNoteValidatedRpc({
      creditNoteId,
      responsePayload: factusResponse,
      providerCreditNoteId: validatedCreditNote.creditNoteId,
      creditNoteNumber: validatedCreditNote.creditNoteNumber,
      cude: validatedCreditNote.cude,
    });
    console.info("[FISCAL][credit-note] mark validated", {
      creditNoteId,
      hasError: Boolean(validated.error),
      errorCode: validated.error?.code,
      errorMessage: validated.error?.message,
      providerCreditNoteId: validatedCreditNote.creditNoteId,
      creditNoteNumber: validatedCreditNote.creditNoteNumber,
    });
    if (validated.error) throw validated.error;

    return {
      creditNoteId,
      providerCreditNoteId: validatedCreditNote.creditNoteId,
      creditNoteNumber: validatedCreditNote.creditNoteNumber,
      cude: validatedCreditNote.cude,
      response: factusResponse,
    };
  } catch (error: any) {
    const normalized = input.provider.normalizeError(error);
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
