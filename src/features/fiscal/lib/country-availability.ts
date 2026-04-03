export const ELECTRONIC_INVOICING_SUPPORTED_COUNTRIES = ["CO"] as const;

export function normalizeCountryCode(country?: string | null) {
  return String(country || "").trim().toUpperCase();
}

export function supportsElectronicInvoicingByCountry(country?: string | null) {
  return ELECTRONIC_INVOICING_SUPPORTED_COUNTRIES.includes(
    normalizeCountryCode(country) as (typeof ELECTRONIC_INVOICING_SUPPORTED_COUNTRIES)[number],
  );
}
