// auth-errors.ts

// 1) Tipos base
export type AuthBucket =
  | "signin_email"
  | "signup_email"
  | "signin_oauth"
  | "signup_oauth";

export type Buckets = ReadonlyArray<AuthBucket>;

export type AuthErrorCode =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "user_banned"
  | "user_not_found"
  | "weak_password"
  | "email_exists"
  | "user_already_exists"
  | "signup_disabled"
  | "email_provider_disabled"
  | "email_address_invalid"
  | "validation_failed"
  | "over_request_rate_limit"
  | "over_email_send_rate_limit"
  | "request_timeout"
  | "unexpected_failure"
  | "provider_disabled"
  | "oauth_provider_not_supported"
  | "bad_oauth_callback"
  | "bad_oauth_state"
  | "flow_state_expired"
  | "flow_state_not_found"
  | "provider_email_needs_verification"
  | "captcha_failed";

export type AuthErrorUI = {
  code: AuthErrorCode | "unknown";
  title: string;
  message: string;
  action?: string;
  buckets?: Buckets; // <- readonly array, no mutable
};

// 2) Mapa de errores (usa `satisfies` para validar las claves/shape)
export const AUTH_ERRORS = {
  // --- Email & Password: SIGN IN ---
  invalid_credentials: {
    title: "Credenciales inválidas",
    message: "El correo o la contraseña no coinciden.",
    action: "Verifica tus datos o restablece tu contraseña.",
    buckets: ["signin_email"] as const,
  },
  email_not_confirmed: {
    title: "Email no verificado",
    message: "Debes confirmar tu correo antes de iniciar sesión.",
    action: "Revisa tu bandeja o solicita reenvío del correo de verificación.",
    buckets: ["signin_email"] as const,
  },
  user_banned: {
    title: "Cuenta bloqueada",
    message: "Tu cuenta está temporalmente bloqueada.",
    action: "Contacta soporte si crees que es un error.",
    buckets: ["signin_email", "signin_oauth"] as const,
  },
  user_not_found: {
    title: "Usuario no encontrado",
    message: "No existe una cuenta con ese correo.",
    action: "Regístrate o intenta con otro correo.",
    buckets: ["signin_email"] as const,
  },

  // --- Email & Password: SIGN UP ---
  weak_password: {
    title: "Contraseña débil",
    message: "La contraseña no cumple los criterios mínimos de seguridad.",
    action:
      "Usa una contraseña más larga con mayúsculas, minúsculas, números y símbolos.",
    buckets: ["signup_email"] as const,
  },
  email_exists: {
    title: "Email ya registrado",
    message: "Ese correo ya está asociado a una cuenta.",
    action: "Inicia sesión o usa recuperar contraseña.",
    buckets: ["signup_email"] as const,
  },
  user_already_exists: {
    title: "Usuario ya existe",
    message: "Ya existe un usuario con ese correo o teléfono.",
    action: "Inicia sesión o usa recuperar contraseña.",
    buckets: ["signup_email"] as const,
  },
  signup_disabled: {
    title: "Registros deshabilitados",
    message: "La creación de cuentas está desactivada en este momento.",
    action: "Intenta más tarde o contacta soporte.",
    buckets: ["signup_email", "signup_oauth"] as const,
  },
  email_provider_disabled: {
    title: "Email/Password deshabilitado",
    message: "El registro por correo y contraseña está desactivado.",
    action: "Usa otro método de acceso o contacta soporte.",
    buckets: ["signup_email"] as const,
  },
  email_address_invalid: {
    title: "Email no permitido",
    message: "No se admiten dominios de prueba/ejemplo.",
    action: "Registra un correo diferente.",
    buckets: ["signup_email"] as const,
  },
  validation_failed: {
    title: "Datos inválidos",
    message: "Los datos enviados no cumplen el formato esperado.",
    action: "Revisa el formulario e inténtalo de nuevo.",
    buckets: [
      "signup_email",
      "signin_email",
      "signup_oauth",
      "signin_oauth",
    ] as const,
  },

  // --- Rate limits & temporales ---
  over_request_rate_limit: {
    title: "Demasiadas solicitudes",
    message: "Has superado el límite de intentos. Espera un momento.",
    action: "Intenta nuevamente en unos minutos.",
    buckets: [
      "signin_email",
      "signup_email",
      "signin_oauth",
      "signup_oauth",
    ] as const,
  },
  over_email_send_rate_limit: {
    title: "Límite de correos",
    message: "Se han enviado demasiados emails a esta dirección recientemente.",
    action: "Espera unos minutos y vuelve a intentar.",
    buckets: ["signup_email", "signin_email"] as const,
  },
  request_timeout: {
    title: "Tiempo de espera agotado",
    message: "La solicitud tardó demasiado en procesarse.",
    action: "Reintenta la operación.",
    buckets: [
      "signin_email",
      "signup_email",
      "signin_oauth",
      "signup_oauth",
    ] as const,
  },
  unexpected_failure: {
    title: "Algo salió mal",
    message: "El servicio de autenticación tuvo un problema inesperado.",
    action: "Intenta de nuevo o contacta soporte.",
    buckets: [
      "signin_email",
      "signup_email",
      "signin_oauth",
      "signup_oauth",
    ] as const,
  },

  // --- OAuth (Google, etc.) ---
  provider_disabled: {
    title: "Proveedor deshabilitado",
    message: "Este proveedor de acceso no está habilitado.",
    action: "Usa otro método o contacta soporte.",
    buckets: ["signin_oauth", "signup_oauth"] as const,
  },
  oauth_provider_not_supported: {
    title: "Proveedor no soportado",
    message: "El proveedor OAuth usado no está disponible.",
    action: "Elige otro proveedor.",
    buckets: ["signin_oauth", "signup_oauth"] as const,
  },
  bad_oauth_callback: {
    title: "Callback OAuth inválido",
    message: "Faltan parámetros requeridos en el retorno del proveedor.",
    action: "Reintenta iniciar sesión.",
    buckets: ["signin_oauth", "signup_oauth"] as const,
  },
  bad_oauth_state: {
    title: "Estado OAuth inválido",
    message: "El estado devuelto por el proveedor no es válido.",
    action: "Reintenta el acceso desde el inicio.",
    buckets: ["signin_oauth", "signup_oauth"] as const,
  },
  flow_state_expired: {
    title: "Flujo expirado",
    message: "El estado del flujo de autenticación expiró.",
    action: "Inicia sesión nuevamente.",
    buckets: ["signin_oauth", "signup_oauth"] as const,
  },
  flow_state_not_found: {
    title: "Flujo no encontrado",
    message: "El estado del flujo ya no existe (limpieza/expiración).",
    action: "Inicia sesión nuevamente.",
    buckets: ["signin_oauth", "signup_oauth"] as const,
  },
  provider_email_needs_verification: {
    title: "Verifica tu email",
    message:
      "Tu proveedor no verificó el correo; se envió un email de verificación.",
    action: "Revisa tu bandeja y confirma tu correo.",
    buckets: ["signin_oauth", "signup_oauth"] as const,
  },
  captcha_failed: {
    title: "CAPTCHA fallido",
    message: "No se pudo verificar el desafío CAPTCHA.",
    action: "Completa el CAPTCHA e inténtalo de nuevo.",
    buckets: ["signin_oauth", "signup_oauth", "signup_email"] as const,
  },
} satisfies Record<AuthErrorCode, Omit<AuthErrorUI, "code">>;

// 3) Helper de normalización
export function getAuthErrorUI(err: unknown): AuthErrorUI {
  const anyErr = err as { code?: string; message?: string; name?: string };
  const code = (anyErr?.code || "").trim() as AuthErrorCode;

  if (code && AUTH_ERRORS[code]) {
    return { code, ...AUTH_ERRORS[code] };
  }

  // Fallbacks por mensaje
  if (
    anyErr?.name === "AuthApiError" &&
    /Invalid login credentials/i.test(anyErr?.message || "")
  ) {
    return { code: "invalid_credentials", ...AUTH_ERRORS.invalid_credentials };
  }
  if (/Email not confirmed/i.test(anyErr?.message || "")) {
    return { code: "email_not_confirmed", ...AUTH_ERRORS.email_not_confirmed };
  }

  return {
    code: "unknown",
    title: "Error de autenticación",
    message: anyErr?.message || "No se pudo completar la operación.",
  };
}
