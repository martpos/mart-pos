import type {
  FiscalCreditNotePayload,
  FiscalEnvironment,
  FiscalInvoicePayload,
  FiscalMunicipalityCatalogRow,
  FiscalNumberingRangeRow,
  FiscalProvider,
  FiscalProviderNormalizedError,
  FiscalTributeCatalogRow,
} from "@/lib/fiscal/types";

export interface FiscalProviderAdapter {
  provider: FiscalProvider;
  submitInvoice(
    environment: FiscalEnvironment,
    payload: FiscalInvoicePayload,
  ): Promise<any>;
  submitCreditNote(
    environment: FiscalEnvironment,
    payload: FiscalCreditNotePayload,
  ): Promise<any>;
  getNumberingRanges(
    environment: FiscalEnvironment,
    filters?: {
      isActive?: boolean;
      document?: string | number;
    },
  ): Promise<FiscalNumberingRangeRow[]>;
  getMunicipalitiesCatalog(
    environment: FiscalEnvironment,
  ): Promise<FiscalMunicipalityCatalogRow[]>;
  getTributesCatalog(
    environment: FiscalEnvironment,
  ): Promise<FiscalTributeCatalogRow[]>;
  downloadInvoiceDocument(
    environment: FiscalEnvironment,
    number: string,
    format: "pdf" | "xml",
  ): Promise<{ fileName: string; base64Content: string }>;
  deleteInvoiceByReference(
    environment: FiscalEnvironment,
    referenceCode: string,
  ): Promise<{ status: string; message: string }>;
  getInvoiceByNumber(
    environment: FiscalEnvironment,
    number: string,
  ): Promise<any>;
  normalizeError(error: unknown): FiscalProviderNormalizedError;
}
