import { headers } from "next/headers";
import { FormGetStarted } from "./_components/form-get-started";
import { POS_COUNTRY_CONFIG, CountryCode } from "@/lib/country-config";

export default async function PageGetStarted() {
  const h = await headers();

  const detectedCountry = (h.get("x-vercel-ip-country") ??
    h.get("cf-ipcountry") ??
    "US") as CountryCode;

  const countryConfig =
    POS_COUNTRY_CONFIG[detectedCountry] ?? POS_COUNTRY_CONFIG.US;

  return (
    <FormGetStarted
      country={countryConfig.country}
      currency={countryConfig.currency}
    />
  );
}
