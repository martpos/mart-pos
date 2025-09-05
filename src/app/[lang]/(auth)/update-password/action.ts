"use server";

import { AuthErrorCode, getAuthErrorUI } from "@/lib/auth-errors";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { createClient } from "@/lib/supabase/server";
import { AuthError, User } from "@supabase/supabase-js";

export type updatePasswordState = {
  data: { user: User } | { user: null };
  error: AuthError | null;
  message: string;
  code: AuthErrorCode | "unknown";
  title: string;
  actionHint?: string;
  type: "success" | "error" | "info";
};

export async function updatePassword(
  _prevState: updatePasswordState,
  formData: FormData
): Promise<updatePasswordState> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.updateUser(
      { password: formData.get("password") as string },
      { emailRedirectTo: `${siteConfig.url}/login` }
    );

    if (error) {
      const ui = getAuthErrorUI(error);
      return {
        data: { user: null },
        error,
        message: ui.message,
        title: ui.title,
        code: ui.code,
        actionHint: ui.action,
        type: "error",
      };
    }

    if (data?.user) {
      return {
        data: { user: data.user },
        error: null,
        message:
          "¡Contraseña actualizada correctamente! Por favor, inicia sesión de nuevo.",
        code: "unknown",
        title: "Contraseña actualizada",
        type: "success",
      };
    }

    return {
      data: { user: null },
      error: null,
      message: "No se pudo completar el inicio de sesión.",
      code: "unknown",
      title: "Error de autenticación",
      type: "error",
    };
  } catch (err) {
    const ui = getAuthErrorUI(err);
    return {
      data: { user: null },
      error: err as AuthError,
      message: ui.message,
      title: ui.title,
      code: ui.code,
      actionHint: ui.action,
      type: "error",
    };
  }
}
