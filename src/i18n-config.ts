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
  locales: ["en", "es"],
  defaultLocale: "en",
  basePath: "/",
  noPrefix: false,
  localeDetector: (request: NextRequest) => {
    const acceptLanguage =
      request.headers.get("accept-language") || "en-US,en;q=0.5";
    return detectLanguage(acceptLanguage).langDetected;
  },
};

export default i18nConfig;
