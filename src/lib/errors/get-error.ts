import { CODES, ErrorCode } from "./codes";

type Lang = "es" | "en";

export function getError(code: ErrorCode, lang: Lang = "en") {
  const errorObj = CODES[code];

  if (!errorObj) {
    return {
      status: 500,
      code: "UNKNOWN_ERROR",
      serenity: "error",
      title: lang === "es" ? "Error desconocido" : "Unknown error",
      detail:
        lang === "es"
          ? "Ha ocurrido un error inesperado."
          : "An unexpected error occurred.",
    };
  }

  const messages = errorObj[lang] ?? errorObj["en"];

  return {
    status: errorObj.status,
    code: errorObj.code,
    serenity: errorObj.serenity,
    title: messages.title,
    detail: messages.detail,
  };
}
