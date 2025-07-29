import { siteConfig as en } from "./site-config/site-config-en";
import { siteConfig as es } from "./site-config/site-config-es";

export const BLUR_FADE_DELAY = 0.15;

export function getSiteConfig(locale: string) {
  switch (locale) {
    case "es":
      return es;
    case "en":
      return en;
    default:
      return es; // fallback
  }
}
