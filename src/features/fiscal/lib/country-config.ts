export type FiscalCountryFieldKey =
  | "identificationDocumentId"
  | "municipalityId"
  | "contributorType"
  | "vatResponsibility";

export type FiscalCountryFieldDefinition = {
  key: FiscalCountryFieldKey;
  width?: "full" | "half";
};

export type FiscalCountryFormValues = {
  identificationDocumentId: string;
  municipalityId: string;
  contributorType: "company" | "person";
  vatResponsibility: "iva_responsible" | "iva_not_responsible";
};

export type FiscalCountryConfig = {
  countryCode: string;
  electronicInvoicingAvailable: boolean;
  taxIdLabel: string;
  taxIdMaxLength: number | null;
  fields: FiscalCountryFieldDefinition[];
  getDefaults: (
    raw?: Record<string, unknown> | null,
  ) => FiscalCountryFormValues;
  buildPayload: (values: FiscalCountryFormValues) => Record<string, unknown>;
};

const DEFAULT_COUNTRY_FORM_VALUES: FiscalCountryFormValues = {
  identificationDocumentId: "6",
  municipalityId: "",
  contributorType: "company",
  vatResponsibility: "iva_responsible",
};

const colombiaFiscalConfig: FiscalCountryConfig = {
  countryCode: "CO",
  electronicInvoicingAvailable: true,
  taxIdLabel: "NIT",
  taxIdMaxLength: 10,
  fields: [
    { key: "identificationDocumentId", width: "half" },
    { key: "municipalityId", width: "half" },
    { key: "contributorType", width: "half" },
    { key: "vatResponsibility", width: "full" },
  ],
  getDefaults(raw) {
    const safeRaw =
      raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const organizationTypeId = String(safeRaw.organization_type_id ?? "1");
    const tributeId = String(safeRaw.tribute_id ?? "1");

    return {
      identificationDocumentId: String(
        safeRaw.identification_document_id ??
          (organizationTypeId === "2" ? "3" : "6"),
      ),
      municipalityId: String(safeRaw.municipality_id ?? ""),
      contributorType: organizationTypeId === "2" ? "person" : "company",
      vatResponsibility:
        tributeId === "1" ? "iva_responsible" : "iva_not_responsible",
    };
  },
  buildPayload(values) {
    return {
      municipality_id: values.municipalityId
        ? Number(values.municipalityId)
        : null,
      organization_type_id: values.contributorType === "person" ? 2 : 1,
      identification_document_id: values.identificationDocumentId
        ? Number(values.identificationDocumentId)
        : null,
      tribute_id: values.vatResponsibility === "iva_responsible" ? 1 : 21,
      responsibilities:
        values.contributorType === "person" ? ["R-99-PN"] : ["O-13"],
    };
  },
};

const FISCAL_COUNTRY_CONFIGS: Record<string, FiscalCountryConfig> = {
  CO: colombiaFiscalConfig,
};

export function getFiscalCountryConfig(countryCode?: string | null) {
  const normalized = String(countryCode || "").trim().toUpperCase();
  return FISCAL_COUNTRY_CONFIGS[normalized] ?? null;
}

export function getFiscalTaxIdLabel(countryCode?: string | null) {
  return getFiscalCountryConfig(countryCode)?.taxIdLabel ?? null;
}

export function getFiscalTaxIdMaxLength(countryCode?: string | null) {
  return getFiscalCountryConfig(countryCode)?.taxIdMaxLength ?? null;
}

export function getDefaultFiscalCountryFormValues(
  countryCode?: string | null,
  raw?: Record<string, unknown> | null,
) {
  const config = getFiscalCountryConfig(countryCode);
  if (!config) return { ...DEFAULT_COUNTRY_FORM_VALUES };
  return config.getDefaults(raw);
}

export function buildFiscalCountryPayload(
  countryCode?: string | null,
  values?: Partial<FiscalCountryFormValues>,
) {
  const config = getFiscalCountryConfig(countryCode);
  if (!config) return {} as Record<string, unknown>;

  return config.buildPayload({
    ...DEFAULT_COUNTRY_FORM_VALUES,
    ...values,
  });
}
