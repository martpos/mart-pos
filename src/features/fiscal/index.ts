// Actions
export * from "./actions";

// Lib - NIT Utils
export {
  NIT_MIN_LENGTH,
  NIT_MAX_LENGTH,
  sanitizeDigits,
  normalizeFiscalDocumentByType,
  calculateNitDv,
  validateNitBasic,
  validateFiscalDocumentByType,
} from "@/lib/fiscal/countries/co/nit-utils";

// Lib - Country Availability
export {
  ELECTRONIC_INVOICING_SUPPORTED_COUNTRIES,
  normalizeCountryCode,
  supportsElectronicInvoicingByCountry,
} from "@/lib/fiscal/country-availability";

// Lib - DIAN Invoice PDF
export {
  DEFAULT_DIAN_INVOICE_PDF_TEXTS,
  buildDianInvoicePdfFromFactus,
  type MartPosInvoicePdfTexts,
} from "@/lib/fiscal/countries/co/dian-invoice-pdf";

// Lib - Provider Adapter
export { type FiscalProviderAdapter } from "@/lib/fiscal/provider-adapter";

// Lib - Environment
export {
  normalizeFiscalEnvironment,
  type FiscalEnvironment,
} from "@/lib/fiscal/environment";

// Lib - Orchestrator
export {
  processFiscalInvoiceForSale,
  processFiscalCreditNote,
  processExistingFiscalInvoice,
} from "@/lib/fiscal/countries/co/orchestrator";

// Lib - Types
export type * from "@/lib/fiscal/types";
export type * from "@/lib/fiscal/countries/co/factus-types";

// Lib - Catalogs
export {
  IDENTIFICATION_DOCUMENT_OPTIONS,
  ORGANIZATION_TYPE_OPTIONS,
  TRIBUTE_OPTIONS,
  COMMON_FISCAL_RESPONSIBILITIES,
} from "@/lib/fiscal/countries/co/catalogs";

// Lib - Country Config
export {
  getFiscalCountryConfig,
  getFiscalTaxIdLabel,
  getFiscalTaxIdMaxLength,
  getDefaultFiscalCountryFormValues,
  buildFiscalCountryPayload,
  type FiscalCountryFieldKey,
  type FiscalCountryFieldDefinition,
  type FiscalCountryFormValues,
  type FiscalCountryConfig,
} from "@/lib/fiscal/countries/co/country-config";

// Lib - Factus Unit Mapping
export {
  getFactusUnitMapping,
  getFactusUnitCodeForMeasureUnit,
  getFactusUnitMeasureId,
  normalizeFactusItemUnits,
  normalizeFactusPayloadUnits,
  SUPPORTED_FACTUS_UNITS,
} from "@/lib/fiscal/countries/co/factus-unit-mapping";

// Lib - Factus Client
export {
  submitFactusInvoice,
  submitFactusCreditNote,
  getFactusNumberingRanges,
  getFactusMunicipalitiesCatalog,
  getFactusTributesCatalog,
  getFactusAcquirerByDocument,
  downloadFactusInvoiceDocument,
  deleteFactusInvoiceByReference,
  getFactusInvoiceByNumber,
  normalizeFactusError,
  searchFactusMunicipalities,
} from "@/lib/fiscal/countries/co/factus-client";

// Providers
export { getFiscalProviderAdapter } from "@/lib/fiscal/providers";
export { factusAdapter } from "@/lib/fiscal/countries/co/providers/factus-adapter";

// Hooks
export { useFactusAcquirerSuggestion } from "./hooks/use-factus-acquirer-suggestion";
