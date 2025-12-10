import { siteConfig as en } from "./site-config/site-config-en";
import { siteConfig as es } from "./site-config/site-config-es";
import { siteConfig as es_CO } from "./site-config/site-config-es-CO";

export const BLUR_FADE_DELAY = 0.15;

export function getSiteConfig(locale: string) {
  switch (locale) {
    case "es":
      return es;
    case "es-CO":
      return es_CO;
    case "en":
      return en;
    default:
      return es;
  }
}
