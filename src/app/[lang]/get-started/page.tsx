import { headers } from "next/headers";
import { FormGetStarted } from "./_components/form-get-started";

function resolveCurrency(country: string) {
  switch (country) {
    case "CO":
      return "COP";
    case "MX":
      return "MXN";
    case "ES":
      return "EUR";
    case "AR":
      return "ARS";
    case "CL":
      return "CLP";
    default:
      return "USD";
  }
}

export default async function PageGetStarted() {
  const h = await headers();
  const country = h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "US";
  const currency = resolveCurrency(country);

  return <FormGetStarted country={country} currency={currency} />;
}
