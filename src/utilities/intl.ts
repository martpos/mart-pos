import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

export const locales = ['es', 'en'];
export const defaultLocale = 'es';

export function detectLanguage(acceptLanguage: string) {
  const headers = {
    'accept-language': acceptLanguage,
  };
  const languages = new Negotiator({
    headers,
  }).languages();
  const langDetected = match(languages, locales, defaultLocale);
  return {
    langDetected,
  };
}
