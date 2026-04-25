import {
  getInvoiceRetryRow,
  markInvoiceSubmittedRpc,
  markInvoiceValidatedRpc,
} from "@/lib/fiscal/countries/co/fiscal-repository";
import {
  extractValidatedBill,
  isPendingDianConflict,
  safeMarkInvoiceFailed,
  summarizeFactusPayload,
} from "@/lib/fiscal/countries/co/factus-runtime";
import { normalizeFactusV1InvoicePayload } from "@/lib/fiscal/countries/co/payload-utils";
import type { FiscalProviderAdapter } from "@/lib/fiscal/provider-adapter";
import type {
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";

export async function runFiscalInvoiceRetryFlow(input: {
  invoiceId: string;
  environment?: FiscalEnvironment;
  provider: FiscalProviderAdapter;
  requestPayloadOverride?: FiscalInvoicePayload | null;
  readInvoicePayload: (
    invoiceId: string,
    environment: FiscalEnvironment,
    preferStoredPayload?: boolean,
  ) => Promise<FiscalInvoicePayload>;
}) {
  console.info("[FISCAL][invoice-retry] start", {
    invoiceId: input.invoiceId,
    environment: input.environment ?? null,
    overridePayload: Boolean(input.requestPayloadOverride),
  });

  const { data, error } = await getInvoiceRetryRow(input.invoiceId);
  if (error || !data) {
    throw new Error("Unable to load electronic invoice for retry.");
  }

  const invoiceId = String((data as any).id);
  const environment =
    input.environment ??
    (((data as any).environment as FiscalEnvironment | null) ?? "sandbox");

  try {
    const basePayload =
      input.requestPayloadOverride ??
      (await input.readInvoicePayload(invoiceId, environment, false));
    const requestPayload = normalizeFactusV1InvoicePayload(basePayload);

    const submitted = await markInvoiceSubmittedRpc({
      invoiceId,
      requestPayload,
    });
    console.info("[FISCAL][invoice-retry] mark submitted", {
      invoiceId,
      hasError: Boolean(submitted.error),
      errorCode: submitted.error?.code,
      errorMessage: submitted.error?.message,
    });
    if (submitted.error) throw submitted.error;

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

    const factusResponse = await input.provider.submitInvoice(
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
