import {
  getMposCoreErrorCode,
  getMposCoreErrorMessage,
} from "./client.ts";

function isMissingDefaultPrinterMessage(message: string) {
  return message.toLowerCase().includes("no default printer configured");
}

export function getMposCoreErrorTranslationKey(error: unknown) {
  switch (getMposCoreErrorCode(error)) {
    case "bridge_unavailable":
      return "agent-card.error_bridge_unavailable";
    case "auth_invalid":
      return "agent-card.error_auth_invalid";
    case "origin_rejected":
      return "agent-card.error_origin_rejected";
    case "pairing_expired":
      return "agent-card.error_pairing_expired";
    case "timeout":
      return "agent-card.error_timeout";
    case "print_failed":
      return "agent-card.error_print_failed";
    default:
      return "agent-card.error_unexpected";
  }
}

export function getMposCoreErrorDisplayMessage(
  error: unknown,
  t: (key: string) => string,
) {
  const message = getMposCoreErrorMessage(error);

  if (message.trim() && isMissingDefaultPrinterMessage(message)) {
    return t("agent-card.error_default_printer_missing");
  }

  if (message.trim()) {
    return message;
  }

  return t(getMposCoreErrorTranslationKey(error));
}

export function isMissingDefaultPrinterError(error: unknown) {
  return isMissingDefaultPrinterMessage(getMposCoreErrorMessage(error));
}
