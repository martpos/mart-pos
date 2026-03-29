"use client";

const STORAGE_KEY = "mpos-core-receipt-preferences";

export type ReceiptCutRule = "always" | "never" | "receipts_only";
export type ReceiptCashDrawerRule = "never" | "cash_sales" | "always";
export type ReceiptLayoutDensity = "compact" | "comfortable";
export type ReceiptStructure = "grouped" | "detailed";
export type ReceiptLogoSize = "small" | "medium" | "large";

export interface ReceiptDocumentTextRule {
  includeCommercialText: boolean;
  includeFiscalText: boolean;
}

export interface MposCoreReceiptPreferences {
  finalMessage: string;
  commercialText: string;
  fiscalText: string;
  showLogo: boolean;
  showQr: boolean;
  showBarcode: boolean;
  openCashDrawerOnEverySale: boolean;
  logoSize: ReceiptLogoSize;
  layoutDensity: ReceiptLayoutDensity;
  receiptStructure: ReceiptStructure;
  includeCut: ReceiptCutRule;
  includeCashDrawer: ReceiptCashDrawerRule;
  documentRules: {
    standardSale: ReceiptDocumentTextRule;
    electronicInvoice: ReceiptDocumentTextRule;
  };
}

export const DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES: MposCoreReceiptPreferences =
  {
    finalMessage: "",
    commercialText: "",
    fiscalText: "",
    showLogo: true,
    showQr: true,
    showBarcode: true,
    openCashDrawerOnEverySale: false,
    logoSize: "medium",
    layoutDensity: "compact",
    receiptStructure: "grouped",
    includeCut: "always",
    includeCashDrawer: "cash_sales",
    documentRules: {
      standardSale: {
        includeCommercialText: true,
        includeFiscalText: false,
      },
      electronicInvoice: {
        includeCommercialText: true,
        includeFiscalText: true,
      },
    },
  };

function normalizePreferences(
  value: Partial<MposCoreReceiptPreferences> | null | undefined,
): MposCoreReceiptPreferences {
  return {
    ...DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES,
    ...value,
    documentRules: {
      standardSale: {
        ...DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES.documentRules.standardSale,
        ...value?.documentRules?.standardSale,
      },
      electronicInvoice: {
        ...DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES.documentRules.electronicInvoice,
        ...value?.documentRules?.electronicInvoice,
      },
    },
  };
}

export function getStoredMposCoreReceiptPreferences() {
  if (typeof window === "undefined") {
    return DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES;
    }

    return normalizePreferences(
      JSON.parse(raw) as Partial<MposCoreReceiptPreferences>,
    );
  } catch {
    return DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES;
  }
}

export function saveMposCoreReceiptPreferences(
  preferences: MposCoreReceiptPreferences,
) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
}
