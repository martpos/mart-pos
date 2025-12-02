import { CODES, ErrorCode } from "./codes";

export type Lang = "es" | "en";

function normalizeErrorCode(code: string | undefined): ErrorCode {
  if (code && code in CODES) {
    return code as ErrorCode;
  }
  return "UNKNOWN_ERROR";
}

function normalizeLang(lang: string | undefined): Lang {
  return lang === "es" ? "es" : "en";
}

export function getError(
  code: ErrorCode | string | undefined,
  lang: string = "en"
) {
  const normalizedCode = normalizeErrorCode(code);
  const normalizedLang = normalizeLang(lang);

  const errorObj = CODES[normalizedCode];
  const messages = errorObj[normalizedLang];

  return {
    status: errorObj.status,
    code: errorObj.code,
    serenity: errorObj.serenity,
    title: messages.title,
    detail: messages.detail,
  };
}
