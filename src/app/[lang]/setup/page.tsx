import { headers } from "next/headers";
import { SetupOnboarding } from "./_components/setup-onboarding";
import { POS_COUNTRY_CONFIG } from "@/lib/country-config";

export default async function SetupPage() {
  const countryHeader = (await headers()).get("x-vercel-ip-country");
  const fallbackCountry = countryHeader && POS_COUNTRY_CONFIG[countryHeader]
    ? countryHeader
    : "US";

  return <SetupOnboarding defaultCountry={fallbackCountry} />;
}
