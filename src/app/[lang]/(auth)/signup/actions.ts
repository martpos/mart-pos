// actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type { AuthError, Session, User } from "@supabase/supabase-js";

// Importa el helper y tipos
import { getAuthErrorUI } from "@/lib/auth-errors";
import type { AuthErrorCode } from "@/lib/auth-errors";

// Mapea códigos relevantes de signup a un status de UI
function signupStatusFromCode(
  code: AuthErrorCode | "unknown"
): "ok" | "verify" | "duplicate" | "error" {
  switch (code) {
    case "email_not_confirmed":
    case "provider_email_needs_verification":
      return "verify";
    case "email_exists":
    case "user_already_exists":
      return "duplicate";
    default:
      return "error";
  }
}

type State = {
  data: {
    user: User | null;
    session: Session | null;
  };
  error: AuthError | null;
  status?: "ok" | "verify" | "duplicate" | "error";
  message?: string;
  // opcional, útil para la UI
  code?: AuthErrorCode | "unknown";
  title?: string;
  actionHint?: string;
};

export async function signup(
  _prevState: State,
  formData: FormData
): Promise<State> {
  try {
    const supabase = await createClient();

    const email = (formData.get("email") as string) || "";
    const password = (formData.get("password") as string) || "";

    const { data, error } = await supabase.auth.signUp({ email, password });

    // 1) Si hay error, normalizamos con nuestro helper
    if (error) {
      const ui = getAuthErrorUI(error);
      return {
        data: { user: null, session: null },
        error, // conserva el original por si quieres loggear
        status: signupStatusFromCode(ui.code),
        message: ui.message,
        title: ui.title,
        code: ui.code,
        actionHint: ui.action,
      };
    }

    const user = data?.user ?? null;
    const session = data?.session ?? null;
    const identities = Array.isArray(user?.identities) ? user!.identities : [];

    // 2) Casos típicos de Supabase en signup (email + password):
    // - user && !session && identities.length > 0  -> cuenta creada, requiere verificación por email
    // - user && !session && identities.length === 0 -> posible duplicado (usuario ya existía sin nueva identidad creada)

    if (user && !session && identities.length > 0) {
      return {
        data: { user, session: null },
        error: null,
        status: "verify",
        message: "Te enviamos un correo de verificación para continuar.",
        code: "email_not_confirmed",
        title: "Email no verificado",
        actionHint: "Revisa tu bandeja y confirma tu correo.",
      };
    }

    if (user && !session && identities.length === 0) {
      return {
        data: { user: null, session: null },
        error: null,
        status: "duplicate",
        message:
          "Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.",
        code: "user_already_exists",
        title: "Usuario ya existe",
      };
    }

    // 3) Éxito con sesión (si tu proyecto permite auto-login al registrarse)
    if (user && session) {
      return {
        data: { user, session },
        error: null,
        status: "ok",
        message: "Cuenta creada exitosamente.",
      };
    }

    // 4) Fallback raro: ni error ni estados anteriores
    return {
      data: { user: null, session: null },
      error: {
        name: "UnknownError",
        message: "Unexpected signup state",
      } as AuthError,
      status: "error",
      message: "Ha ocurrido un inconveniente. Inténtalo de nuevo más tarde.",
      code: "unknown",
      title: "Error de autenticación",
    };
  } catch (err) {
    // Errores inesperados (network, runtime, etc.)
    const ui = getAuthErrorUI(err);
    return {
      data: { user: null, session: null },
      error: err as AuthError,
      status: signupStatusFromCode(ui.code),
      message: ui.message,
      title: ui.title,
      code: ui.code,
      actionHint: ui.action,
    };
  }
}
