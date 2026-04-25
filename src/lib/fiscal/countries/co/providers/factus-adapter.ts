import {
  deleteFactusInvoiceByReference,
  downloadFactusInvoiceDocument,
  getFactusInvoiceByNumber,
  getFactusMunicipalitiesCatalog,
  getFactusNumberingRanges,
  getFactusTributesCatalog,
  normalizeFactusError,
  submitFactusCreditNote,
  submitFactusInvoice,
} from "@/lib/fiscal/countries/co/factus-client";
import type { FiscalProviderAdapter } from "@/lib/fiscal/provider-adapter";
import type {
  FiscalCreditNotePayload,
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";

export const factusAdapter: FiscalProviderAdapter = {
  provider: "factus",
  submitInvoice(environment: FiscalEnvironment, payload: FiscalInvoicePayload) {
    return submitFactusInvoice(environment, payload);
  },
  submitCreditNote(
    environment: FiscalEnvironment,
    payload: FiscalCreditNotePayload,
  ) {
    return submitFactusCreditNote(environment, payload);
  },
  getNumberingRanges(environment: FiscalEnvironment, filters) {
    return getFactusNumberingRanges(environment, filters);
  },
  getMunicipalitiesCatalog(environment: FiscalEnvironment) {
    return getFactusMunicipalitiesCatalog(environment);
  },
  getTributesCatalog(environment: FiscalEnvironment) {
    return getFactusTributesCatalog(environment);
  },
  downloadInvoiceDocument(
    environment: FiscalEnvironment,
    number: string,
    format: "pdf" | "xml",
  ) {
    return downloadFactusInvoiceDocument(environment, number, format);
  },
  deleteInvoiceByReference(
    environment: FiscalEnvironment,
    referenceCode: string,
  ) {
    return deleteFactusInvoiceByReference(environment, referenceCode);
  },
  getInvoiceByNumber(environment: FiscalEnvironment, number: string) {
    return getFactusInvoiceByNumber(environment, number);
  },
  normalizeError(error: unknown) {
    return normalizeFactusError(error);
  },
};
