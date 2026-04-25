import {
  createInvoiceDraftRpc,
  markInvoiceSubmittedRpc,
  markInvoiceValidatedRpc,
} from "@/lib/fiscal/countries/co/fiscal-repository";
import {
  extractValidatedBill,
  isMissingNumberingRange,
  isPendingDianConflict,
  safeMarkInvoiceFailed,
  summarizeFactusPayload,
  syncStoreNumberingRangesFromFactus,
} from "@/lib/fiscal/countries/co/factus-runtime";
import {
  enrichFiscalPayloadWithMartSaleItems,
  normalizeFactusV1InvoicePayload,
} from "@/lib/fiscal/countries/co/payload-utils";
import type { FiscalProviderAdapter } from "@/lib/fiscal/provider-adapter";
import type {
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";
import type { CreateSaleItem } from "@/features/pos/actions/create-sale-pos";

export async function runFiscalInvoiceFlow(input: {
  storeId: string;
  saleId: string;
  environment: FiscalEnvironment;
  provider: FiscalProviderAdapter;
  requestPayloadOverride?: FiscalInvoicePayload | null;
  saleItemsOverride?: CreateSaleItem[] | null;
  readInvoicePayload: (
    invoiceId: string,
    environment: FiscalEnvironment,
    preferStoredPayload?: boolean,
  ) => Promise<FiscalInvoicePayload>;
}) {
  console.info("[FISCAL][invoice] start", {
    storeId: input.storeId,
    saleId: input.saleId,
    environment: input.environment,
    overridePayload: Boolean(input.requestPayloadOverride),
  });

  let draft = await createInvoiceDraftRpc({
    storeId: input.storeId,
    saleId: input.saleId,
    environment: input.environment,
    provider: input.provider.provider,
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
        input.environment,
      );
      console.info("[FISCAL][invoice] numbering ranges synced", {
        storeId: input.storeId,
        environment: input.environment,
        synced,
      });
      draft = await createInvoiceDraftRpc({
        storeId: input.storeId,
        saleId: input.saleId,
        environment: input.environment,
        provider: input.provider.provider,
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
        environment: input.environment,
        message: syncError?.message ?? "unknown_error",
      });
    }
  }

  if (draft.error || !draft.data) {
    throw draft.error ?? new Error("Unable to create fiscal invoice draft.");
  }

  const invoiceId = String(draft.data);

  try {
    const basePayload =
      input.requestPayloadOverride ??
      (await input.readInvoicePayload(invoiceId, input.environment, false));
    const enrichedPayload = enrichFiscalPayloadWithMartSaleItems(
      basePayload,
      input.saleItemsOverride,
    );
    const requestPayload = normalizeFactusV1InvoicePayload(enrichedPayload);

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

    const submitted = await markInvoiceSubmittedRpc({
      invoiceId,
      requestPayload,
    });
    console.info("[FISCAL][invoice] mark submitted", {
      invoiceId,
      hasError: Boolean(submitted.error),
      errorCode: submitted.error?.code,
      errorMessage: submitted.error?.message,
    });
    if (submitted.error) throw submitted.error;

    const factusResponse = await input.provider.submitInvoice(
      input.environment,
      requestPayload,
    );
    console.info("[FISCAL][invoice] factus response received", { invoiceId });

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
    if (validated.error) throw validated.error;

    return {
      invoiceId,
      providerDocumentId: validatedBill.billId,
      invoiceNumber: validatedBill.invoiceNumber,
      cufe: validatedBill.cufe,
      response: factusResponse,
    };
  } catch (error: any) {
    const normalized = input.provider.normalizeError(error);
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
