import { headers } from "next/headers";
import { SetupOnboarding } from "./_components/setup-onboarding";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";

function decodeDetectedCity(value: string | null) {
  if (!value) return "San Francisco";

  try {
    return decodeURIComponent(value).trim() || "San Francisco";
  } catch {
    return value.trim() || "San Francisco";
  }
}

export default async function SetupPage() {
  const requestHeaders = await headers();
  const countryHeader = requestHeaders.get("x-vercel-ip-country");
  const cityHeader = requestHeaders.get("x-vercel-ip-city");
  const fallbackCountry =
    countryHeader && POS_COUNTRY_CONFIG[countryHeader] ? countryHeader : "US";
  const detectedCity = decodeDetectedCity(cityHeader);

  return (
    <SetupOnboarding
      defaultCountry={fallbackCountry}
      detectedCity={detectedCity}
    />
  );
}
