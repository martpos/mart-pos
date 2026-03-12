import type { NextRequest } from "next/server";
import { detectLanguage } from "./utilities/intl";
import { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

export interface Config {
  locales: readonly string[];
  defaultLocale: string;
  localeCookie?: string;
  localeDetector?: ((request: NextRequest, config: Config) => string) | false;
  prefixDefault?: boolean;
  noPrefix?: boolean;
  basePath?: string;
  serverSetCookie?: "if-empty" | "always" | "never";
  cookieOptions?: Partial<ResponseCookie>;
}

const i18nConfig: Config = {
  locales: ["en", "es", "es-CO", "pt", "fr"],
  defaultLocale: "es",
  prefixDefault: true,
  localeDetector: (request: NextRequest) => {
    return detectLanguage(request);
  },
};

export default i18nConfig;
