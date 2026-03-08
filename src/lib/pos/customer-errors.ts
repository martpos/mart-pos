const CUSTOMER_ERROR_MESSAGES: Record<string, string> = {
  CUSTOMER_NOT_FOUND: "Cliente no encontrado.",
  CUSTOMER_INACTIVE: "El cliente está inactivo.",
  CUSTOMER_NAME_REQUIRED: "El nombre del cliente es obligatorio.",
  CUSTOMER_PHONE_REQUIRED: "El teléfono del cliente es obligatorio.",
  CUSTOMER_ALREADY_EXISTS_PHONE: "Ese teléfono ya existe en la tienda.",
  CUSTOMER_ALREADY_EXISTS_EMAIL: "Ese email ya existe en la tienda.",
  ACCESS_DENIED_INSUFFICIENT_AUTH_ROLE: "No tienes permisos para esta acción.",
  ACCESS_DENIED_INSUFFICIENT_ROLE: "No tienes permisos para esta acción.",
  BAD_REQUEST: "Solicitud inválida.",
  STORE_NOT_FOUND: "Tienda no encontrada.",
  STORE_INACTIVE: "La tienda está inactiva.",
};

function extractCodeFromMessage(message: string | undefined): string | undefined {
  if (!message) return undefined;

  const semanticMatch = message.match(/[A-Z_]{3,}/g);
  if (!semanticMatch?.length) return undefined;

  return semanticMatch.find((segment) => segment in CUSTOMER_ERROR_MESSAGES);
}

export function mapCustomerRpcError(error: unknown): string {
  if (!error) return "Ocurrió un error inesperado. Intenta nuevamente.";

  if (typeof error === "string") {
    const code = extractCodeFromMessage(error);
    return code ? CUSTOMER_ERROR_MESSAGES[code] : error;
  }

  if (typeof error === "object") {
    const maybeError = error as {
      code?: string;
      message?: string;
      details?: string;
      hint?: string;
    };

    const directCode = maybeError.code;
    if (directCode && directCode in CUSTOMER_ERROR_MESSAGES) {
      return CUSTOMER_ERROR_MESSAGES[directCode];
    }

    const fromMessage = extractCodeFromMessage(maybeError.message);
    if (fromMessage) return CUSTOMER_ERROR_MESSAGES[fromMessage];

    const fromDetails = extractCodeFromMessage(maybeError.details);
    if (fromDetails) return CUSTOMER_ERROR_MESSAGES[fromDetails];

    return maybeError.message || "Ocurrió un error inesperado. Intenta nuevamente.";
  }

  return "Ocurrió un error inesperado. Intenta nuevamente.";
}
