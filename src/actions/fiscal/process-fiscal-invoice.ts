"use server";

import {
  processExistingFiscalInvoice,
  processFiscalCreditNote,
  processFiscalInvoiceForSale,
} from "@/lib/fiscal/orchestrator";
import {
  FactusCreditNotePayload,
  FactusEnvironment,
  FactusInvoicePayload,
} from "@/lib/fiscal/factus-types";

export async function processFiscalInvoiceForSaleAction(input: {
  storeId: string;
  saleId: string;
  environment?: FactusEnvironment;
  requestPayloadOverride?: FactusInvoicePayload | null;
}) {
  return processFiscalInvoiceForSale(input);
}

export async function processFiscalInvoiceForSaleSafeAction(input: {
  storeId: string;
  saleId: string;
  environment?: FactusEnvironment;
  requestPayloadOverride?: FactusInvoicePayload | null;
}): Promise<
  | {
      ok: true;
      pending?: boolean;
      message?: string;
      data: Awaited<ReturnType<typeof processFiscalInvoiceForSale>> | null;
    }
  | { ok: false; error: string; code?: string }
> {
  try {
    const data = await processFiscalInvoiceForSale(input);
    return { ok: true, data };
  } catch (error: any) {
    if (error?.code === "FACTUS_DIAN_PENDING") {
      return {
        ok: true,
        pending: true,
        message:
          error?.message ??
          "Factura pendiente por procesamiento en DIAN. Reintenta en unos minutos.",
        data: null,
      };
    }

    const rawMessage =
      typeof error?.message === "string" ? error.message : String(error ?? "");

    let parsedCode: string | undefined;
    let parsedMessage = rawMessage;

    try {
      const parsed = JSON.parse(rawMessage) as { message?: string; code?: string };
      parsedCode = parsed?.code;
      parsedMessage = parsed?.message || rawMessage;
    } catch {
      parsedCode = typeof error?.code === "string" ? error.code : undefined;
    }

    return {
      ok: false,
      error: parsedMessage || "No se pudo emitir la factura electronica.",
      code: parsedCode,
    };
  }
}

export async function processFiscalCreditNoteAction(input: {
  storeId: string;
  electronicInvoiceId: string;
  correctionConceptCode: string;
  environment?: FactusEnvironment;
  requestPayloadOverride?: FactusCreditNotePayload | null;
}) {
  return processFiscalCreditNote(input);
}

export async function processExistingFiscalInvoiceAction(input: {
  invoiceId: string;
  environment?: FactusEnvironment;
  requestPayloadOverride?: FactusInvoicePayload | null;
}) {
  return processExistingFiscalInvoice(input);
}
