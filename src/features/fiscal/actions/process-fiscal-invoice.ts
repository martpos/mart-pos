"use server";

import type { CreateSaleItem } from "@features/pos/actions/create-sale-pos";
import {
  processExistingFiscalInvoice,
  processFiscalCreditNote,
  processFiscalInvoiceForSale,
} from "@/lib/fiscal/countries/co/orchestrator";
import {
  FiscalCreditNotePayload,
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";

export async function processFiscalInvoiceForSaleAction(input: {
  storeId: string;
  saleId: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalInvoicePayload | null;
  saleItemsOverride?: CreateSaleItem[] | null;
}) {
  return processFiscalInvoiceForSale(input);
}

export async function processFiscalInvoiceForSaleSafeAction(input: {
  storeId: string;
  saleId: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalInvoicePayload | null;
  saleItemsOverride?: CreateSaleItem[] | null;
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
  environment?: FiscalEnvironment;
  observation?: string | null;
  requestPayloadOverride?: FiscalCreditNotePayload | null;
}) {
  return processFiscalCreditNote(input);
}

export async function processExistingFiscalInvoiceAction(input: {
  invoiceId: string;
  environment?: FiscalEnvironment;
  requestPayloadOverride?: FiscalInvoicePayload | null;
}) {
  return processExistingFiscalInvoice(input);
}
