"use client";

export type ProductTaxType = "vat" | "exempt" | "excluded";

export interface ProductTaxOption {
  id: string;
  label: string;
  taxCode: string;
  taxType: ProductTaxType;
  previewRate: number | null;
  requiresManualRate: boolean;
}

export interface ProductTaxUiState {
  taxOptionId: string;
  taxRateManual: string;
}

export interface ProductTaxSubmitPayload {
  tax_code: string;
  tax_type: ProductTaxType;
  tax_rate_manual: number | null;
  tax_rate_preview: number;
}

export interface ProductTaxRecordValue {
  tax_code?: string | null;
  tax_type?: string | null;
  tax_rate?: number | string | null;
  tax?: number | string | null;
}

export type ProductTaxValidationErrorKey =
  | "selectionRequired"
  | "manualRequired"
  | "manualNumber"
  | "manualRange"
  | "manualDecimals";

type ProductTaxOptionTemplate = Omit<ProductTaxOption, "label"> & {
  label?: string;
  labelKey?: string;
};

type TaxTranslator = (key: string) => string;

const DEFAULT_TAX_CODE = "01";
const CO_COUNTRY_CODE = "CO";
const CO_OTHER_RATE_OPTION_ID = "co_other_rate";

const PRODUCT_TAX_OPTIONS_BY_COUNTRY: Record<string, ProductTaxOptionTemplate[]> =
  {
    CO: [
      {
        id: "co_vat_19",
        label: "IVA 19%",
        taxCode: DEFAULT_TAX_CODE,
        taxType: "vat",
        previewRate: 19,
        requiresManualRate: false,
      },
      {
        id: "co_vat_5",
        label: "IVA 5%",
        taxCode: DEFAULT_TAX_CODE,
        taxType: "vat",
        previewRate: 5,
        requiresManualRate: false,
      },
      {
        id: "co_vat_0",
        label: "IVA 0%",
        taxCode: DEFAULT_TAX_CODE,
        taxType: "vat",
        previewRate: 0,
        requiresManualRate: false,
      },
      {
        id: "co_exempt",
        label: "Exento",
        taxCode: DEFAULT_TAX_CODE,
        taxType: "exempt",
        previewRate: 0,
        requiresManualRate: false,
      },
      {
        id: "co_excluded",
        label: "Excluido",
        taxCode: DEFAULT_TAX_CODE,
        taxType: "excluded",
        previewRate: 0,
        requiresManualRate: false,
      },
      {
        id: CO_OTHER_RATE_OPTION_ID,
        label: "Otra tarifa",
        taxCode: DEFAULT_TAX_CODE,
        taxType: "vat",
        previewRate: null,
        requiresManualRate: true,
      },
    ],
  };

const PRODUCT_TAX_FALLBACK_OPTIONS: ProductTaxOptionTemplate[] = [
  {
    id: "generic_standard",
    labelKey: "form.taxUi.options.standard",
    taxCode: DEFAULT_TAX_CODE,
    taxType: "vat",
    previewRate: null,
    requiresManualRate: true,
  },
  {
    id: "generic_reduced",
    labelKey: "form.taxUi.options.reduced",
    taxCode: DEFAULT_TAX_CODE,
    taxType: "vat",
    previewRate: null,
    requiresManualRate: true,
  },
  {
    id: "generic_zero",
    labelKey: "form.taxUi.options.zero",
    taxCode: DEFAULT_TAX_CODE,
    taxType: "vat",
    previewRate: 0,
    requiresManualRate: false,
  },
  {
    id: "generic_exempt",
    labelKey: "form.taxUi.options.exempt",
    taxCode: DEFAULT_TAX_CODE,
    taxType: "exempt",
    previewRate: 0,
    requiresManualRate: false,
  },
  {
    id: "generic_other",
    labelKey: "form.taxUi.options.other",
    taxCode: DEFAULT_TAX_CODE,
    taxType: "vat",
    previewRate: null,
    requiresManualRate: true,
  },
];

function normalizeCountry(country?: string | null) {
  return String(country || "").trim().toUpperCase();
}

function toLabel(
  option: ProductTaxOptionTemplate,
  t: TaxTranslator,
): string {
  if (option.label) return option.label;
  if (option.labelKey) return t(option.labelKey);
  return option.id;
}

function getOptionTemplates(country?: string | null) {
  const normalizedCountry = normalizeCountry(country);
  return (
    PRODUCT_TAX_OPTIONS_BY_COUNTRY[normalizedCountry] ??
    PRODUCT_TAX_FALLBACK_OPTIONS
  );
}

function toNumber(value: unknown): number | null {
  if (value === "" || value === null || value === undefined) return null;
  const normalized =
    typeof value === "string" ? value.trim().replace(",", ".") : value;
  const numeric = Number(normalized);
  return Number.isFinite(numeric) ? numeric : null;
}

function roundRate(value: number | null) {
  if (value === null) return null;
  return Number(value.toFixed(2));
}

function formatManualRate(value: number | null) {
  if (value === null) return "";
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function parseManualRate(value: string) {
  const trimmed = value.trim();

  if (trimmed === "") {
    return { error: "manualRequired" as const };
  }

  if (!/^\d{1,3}([.,]\d{1,2})?$/.test(trimmed)) {
    if (!/^\d{1,3}([.,]\d+)?$/.test(trimmed)) {
      return { error: "manualNumber" as const };
    }
    return { error: "manualDecimals" as const };
  }

  const numeric = Number(trimmed.replace(",", "."));

  if (!Number.isFinite(numeric)) {
    return { error: "manualNumber" as const };
  }

  if (numeric < 0 || numeric > 100) {
    return { error: "manualRange" as const };
  }

  return { value: roundRate(numeric) ?? 0 };
}

export function getProductTaxOptionsByCountry(
  country: string | null | undefined,
  t: TaxTranslator,
): ProductTaxOption[] {
  return getOptionTemplates(country).map((option) => ({
    ...option,
    label: toLabel(option, t),
  }));
}

export function getProductTaxOptionById(
  country: string | null | undefined,
  optionId: string,
  t: TaxTranslator,
): ProductTaxOption | null {
  return (
    getProductTaxOptionsByCountry(country, t).find(
      (option) => option.id === optionId,
    ) ?? null
  );
}

export function getDefaultProductTaxUiState(): ProductTaxUiState {
  return {
    taxOptionId: "",
    taxRateManual: "",
  };
}

export function getProductTaxPreviewRate(
  country: string | null | undefined,
  uiState: ProductTaxUiState,
  t: TaxTranslator,
): number {
  const option = getProductTaxOptionById(country, uiState.taxOptionId, t);

  if (!option) return 0;

  if (!option.requiresManualRate) {
    return option.previewRate ?? 0;
  }

  const parsed = parseManualRate(uiState.taxRateManual);
  return "value" in parsed ? (parsed.value ?? 0) : 0;
}

export function mapProductTaxRecordToUiState(
  country: string | null | undefined,
  record: ProductTaxRecordValue,
): ProductTaxUiState {
  const normalizedCountry = normalizeCountry(country);
  const rate = roundRate(toNumber(record.tax_rate ?? record.tax));
  const taxCode = record.tax_code ?? DEFAULT_TAX_CODE;
  const taxType = String(record.tax_type ?? "vat").trim().toLowerCase();

  if (normalizedCountry === CO_COUNTRY_CODE) {
    if (taxCode === DEFAULT_TAX_CODE && taxType === "exempt") {
      return { taxOptionId: "co_exempt", taxRateManual: "" };
    }

    if (taxCode === DEFAULT_TAX_CODE && taxType === "excluded") {
      return { taxOptionId: "co_excluded", taxRateManual: "" };
    }

    if (taxCode === DEFAULT_TAX_CODE && taxType === "vat") {
      if (rate === 19) return { taxOptionId: "co_vat_19", taxRateManual: "" };
      if (rate === 5) return { taxOptionId: "co_vat_5", taxRateManual: "" };
      if (rate === 0) return { taxOptionId: "co_vat_0", taxRateManual: "" };
      if (rate !== null) {
        return {
          taxOptionId: CO_OTHER_RATE_OPTION_ID,
          taxRateManual: formatManualRate(rate),
        };
      }
    }
  }

  if (taxType === "exempt") {
    return { taxOptionId: "generic_exempt", taxRateManual: "" };
  }

  if (taxType === "vat" && rate === 0) {
    return { taxOptionId: "generic_zero", taxRateManual: "" };
  }

  if (taxType === "vat" && rate !== null) {
    return {
      taxOptionId: rate > 0 && rate < 10 ? "generic_reduced" : "generic_other",
      taxRateManual: formatManualRate(rate),
    };
  }

  return getDefaultProductTaxUiState();
}

export function validateProductTaxUiState(
  country: string | null | undefined,
  uiState: ProductTaxUiState,
  t: TaxTranslator,
):
  | { success: true; option: ProductTaxOption; manualRate: number | null }
  | {
      success: false;
      field: "tax_option_id" | "tax_rate_manual";
      errorKey: ProductTaxValidationErrorKey;
    } {
  const option = getProductTaxOptionById(country, uiState.taxOptionId, t);

  if (!option) {
    return {
      success: false,
      field: "tax_option_id",
      errorKey: "selectionRequired",
    };
  }

  if (!option.requiresManualRate) {
    return {
      success: true,
      option,
      manualRate: null,
    };
  }

  const parsed = parseManualRate(uiState.taxRateManual);

  if (!("value" in parsed)) {
    return {
      success: false,
      field: "tax_rate_manual",
      errorKey: parsed.error,
    };
  }

  return {
    success: true,
    option,
    manualRate: parsed.value ?? null,
  };
}

export function mapProductTaxUiStateToPayload(
  country: string | null | undefined,
  uiState: ProductTaxUiState,
  t: TaxTranslator,
):
  | { success: true; payload: ProductTaxSubmitPayload }
  | {
      success: false;
      field: "tax_option_id" | "tax_rate_manual";
      errorKey: ProductTaxValidationErrorKey;
    } {
  const result = validateProductTaxUiState(country, uiState, t);

  if (!result.success) {
    return result;
  }

  const previewRate = result.option.requiresManualRate
    ? result.manualRate ?? 0
    : result.option.previewRate ?? 0;

  return {
    success: true,
    payload: {
      tax_code: result.option.taxCode,
      tax_type: result.option.taxType,
      tax_rate_manual: result.option.requiresManualRate
        ? result.manualRate
        : previewRate,
      tax_rate_preview: previewRate,
    },
  };
}
