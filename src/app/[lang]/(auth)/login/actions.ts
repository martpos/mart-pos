// actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  AuthError,
  Session,
  User,
  WeakPassword,
} from "@supabase/supabase-js";

// Importa tus helpers/constantes
import { getAuthErrorUI } from "@/lib/auth-errors"; // <-- ajusta la ruta
import type { AuthErrorCode } from "@/lib/auth-errors";

// Opcional: estandariza status por código
function statusFromCode(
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
      return code === "unknown" ? "error" : "error";
  }
}

type LoginState = {
  data:
    | { user: User; session: Session; weakPassword?: WeakPassword }
    | { user: null; session: null; weakPassword?: null };
  error: AuthError | null; // Manténlo por compatibilidad si ya lo usas en otros lados
  status?: "ok" | "verify" | "duplicate" | "error";
  message?: string;
  // Extras para la UI (opcional)
  code?: AuthErrorCode | "unknown";
  title?: string;
  actionHint?: string;
};

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  try {
    const supabase = await createClient();

    const email = (formData.get("email") as string) || "";
    const password = (formData.get("password") as string) || "";

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    // Si Supabase devolvió error, lo normalizamos y salimos
    if (error) {
      const ui = getAuthErrorUI(error); // <- aquí se mapea code/title/message/action
      return {
        data: { user: null, session: null, weakPassword: null },
        error, // conserva el original por si quieres loggear
        status: statusFromCode(ui.code),
        message: ui.message,
        title: ui.title,
        code: ui.code,
        actionHint: ui.action,
      };
    }

    // Éxito: comprobamos que haya user y session
    if (data?.user && data?.session) {
      return {
        data: { user: data.user, session: data.session },
        error: null,
        status: "ok",
        message: "¡Bienvenido! Sesión iniciada correctamente.",
      };
    }

    // Caso raro: ni error ni sesión
    return {
      data: { user: null, session: null, weakPassword: null },
      error: null,
      status: "error",
      message: "No se pudo completar el inicio de sesión.",
      code: "unknown",
      title: "Error de autenticación",
    };
  } catch (err) {
    // Errores inesperados (network, parse, etc.)
    const ui = getAuthErrorUI(err);
    return {
      data: { user: null, session: null, weakPassword: null },
      error: err as AuthError,
      status: statusFromCode(ui.code),
      message: ui.message,
      title: ui.title,
      code: ui.code,
      actionHint: ui.action,
    };
  }
}
