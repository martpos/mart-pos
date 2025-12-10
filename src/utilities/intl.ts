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
  const { pathname } = new URL(request.url);

  const pathLocale = pathname.split("/")[1];
  if (locales.includes(pathLocale as any)) {
    return pathLocale;
  }

  const country = request.headers.get("x-vercel-ip-country");
  if (country && countryToLang[country]) {
    return countryToLang[country];
  }

  const acceptLanguage = request.headers.get("accept-language") || "";
  const negotiator = new Negotiator({
    headers: { "accept-language": acceptLanguage },
  });
  const clientLanguages = negotiator.languages();
  const matched = match(clientLanguages, locales, defaultLocale);
  if (matched) return matched;

  return defaultLocale;
}
