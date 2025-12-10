import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";

export const locales = ["es", "en", "es-CO"] as const;
export const defaultLocale = "es";

const countryToLang: Record<string, string> = {
  MX: "es",
  CO: "es-CO",
  AR: "es",
  CL: "es",
  PE: "es",
  ES: "es",
  US: "en",
  CA: "en",
};

export function detectLanguage(request: Request) {
  const { searchParams } = new URL(request.url);
  const queryLang = searchParams.get("lang");
  if (queryLang && locales.includes(queryLang as any)) {
    return queryLang;
  }

  const acceptLanguage = request.headers.get("accept-language") || "";
  const negotiator = new Negotiator({
    headers: { "accept-language": acceptLanguage },
  });
  const supported = negotiator.languages();
  const matchedFromHeader = match(supported, locales, defaultLocale);

  if (matchedFromHeader) return matchedFromHeader;

  const country = request.headers.get("x-vercel-ip-country");
  if (country && countryToLang[country]) {
    return countryToLang[country];
  }
  return defaultLocale;
}
