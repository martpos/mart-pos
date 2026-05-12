import { CountryCode, POS_COUNTRY_CONFIG } from "../geo/country-config";

type FormatMoneyDisplayOptions = {
  spaceBetweenSymbol?: boolean;
};

export function getCountryConfig(country: CountryCode) {
  return POS_COUNTRY_CONFIG[country] ?? POS_COUNTRY_CONFIG.US;
}

export function formatMoneyDisplay(
  value: number | null,
  country: CountryCode,
  options: FormatMoneyDisplayOptions = {},
): string {
  if (value === null) return "";

  const countryConfig = getCountryConfig(country);

  const formatted = new Intl.NumberFormat(countryConfig.locale, {
    minimumFractionDigits: countryConfig.decimals,
    maximumFractionDigits: countryConfig.decimals,
  }).format(value);

  const separator = options.spaceBetweenSymbol === false ? "" : " ";

  return `${countryConfig.symbol}${separator}${formatted}`;
}
