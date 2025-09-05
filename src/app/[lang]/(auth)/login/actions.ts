// actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  AuthError,
  Session,
  User,
  WeakPassword,
} from "@supabase/supabase-js";

import { getAuthErrorUI } from "@/lib/auth-errors";
import type { AuthErrorCode } from "@/lib/auth-errors";

export type LoginState = {
  data:
    | { user: User; session: Session; weakPassword?: WeakPassword }
    | { user: null; session: null; weakPassword?: null };
  error: AuthError | null;
  message: string;
  code: AuthErrorCode | "unknown";
  title: string;
  actionHint?: string;
  type: "success" | "error" | "info";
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

    if (error) {
      const ui = getAuthErrorUI(error);
      return {
        data: { user: null, session: null, weakPassword: null },
        error,
        message: ui.message,
        title: ui.title,
        code: ui.code,
        actionHint: ui.action,
        type: "error",
      };
    }

    if (data?.user && data?.session) {
      return {
        data: { user: data.user, session: data.session },
        error: null,
        message: "¡Bienvenido! Sesión iniciada correctamente.",
        code: "unknown",
        title: "Inicio de sesión exitoso",
        actionHint: "Redirigiendo...",
        type: "success",
      };
    }

    return {
      data: { user: null, session: null, weakPassword: null },
      error: null,
      message: "No se pudo completar el inicio de sesión.",
      code: "unknown",
      title: "Error de autenticación",
      type: "error",
    };
  } catch (err) {
    const ui = getAuthErrorUI(err);
    return {
      data: { user: null, session: null, weakPassword: null },
      error: err as AuthError,
      message: ui.message,
      title: ui.title,
      code: ui.code,
      actionHint: ui.action,
      type: "error",
    };
  }
}
