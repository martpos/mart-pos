import { CountryCode, POS_COUNTRY_CONFIG } from "../geo/country-config";

export function formatMoneyDisplay(
  value: number | null,
  country: CountryCode
): string {
  if (value === null) return "";

  const countryConfig = POS_COUNTRY_CONFIG[country];

  if (!countryConfig) {
    return value.toFixed(2);
  }

  const formatted = new Intl.NumberFormat(countryConfig.locale, {
    minimumFractionDigits: countryConfig.decimals,
    maximumFractionDigits: countryConfig.decimals,
  }).format(value);

  return `${countryConfig.symbol} ${formatted}`;
}
