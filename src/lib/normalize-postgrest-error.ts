const errorMessagesByCode: Record<string, string> = {
  "23505": "Ya existe un registro con estos datos (duplicado).",
  "23503": "La relación no es válida (referencia inexistente).",
  "23502": "Faltan campos obligatorios.",
  "22P02": "El formato de algún dato no es válido.",
  "42501": "No tienes permisos para esta operación.",
};

const errorMessagesByStatus: Record<number, string> = {
  401: "No estás autenticado.",
  403: "No tienes permisos (RLS).",
  404: "Recurso no encontrado.",
  409: "Conflicto de datos.",
};

export function normalizePostgrestError(
  error: {
    message: string;
    details?: string | null;
    hint?: string | null;
    code?: string | null;
  },
  status?: number
) {
  const code = error.code ?? null;

  let user_message = code && errorMessagesByCode[code];

  if (!user_message && status && errorMessagesByStatus[status]) {
    user_message = errorMessagesByStatus[status];
  }

  if (!user_message) {
    user_message = "Ocurrió un error inesperado. Inténtalo de nuevo.";
  }

  const dev_message = `[${status ?? "?"}${code ? " / " + code : ""}] ${
    error.message
  }${error.details ? " — " + error.details : ""}`;

  return { status, code, dev_message, user_message };
}
