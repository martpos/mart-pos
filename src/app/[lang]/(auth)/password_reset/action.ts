"use server";

import { AuthErrorCode, getAuthErrorUI } from "@/lib/auth-errors";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { createClient } from "@/lib/supabase/server";
import { AuthError } from "@supabase/supabase-js";

export type passwordResetState = {
  data: null;
  error: AuthError | null;
  message: string;
  code: AuthErrorCode | "unknown";
  title: string;
  actionHint?: string;
  type: "success" | "error" | "info";
};

export async function passwordReset(
  _prevState: passwordResetState,
  formData: FormData
): Promise<passwordResetState> {
  try {
    const supabase = await createClient();

    const email = (formData.get("email") as string) || "";

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteConfig.url}/update-password`,
    });

    if (error) {
      const ui = getAuthErrorUI(error);
      return {
        data: null,
        error,
        message: ui.message,
        title: ui.title,
        code: ui.code,
        actionHint: ui.action,
        type: "error",
      };
    }

    if (data) {
      return {
        data: null,
        error: null,
        message:
          "Si la cuenta existe, se ha enviado un correo electrónico con instrucciones para restablecer su contraseña.",
        code: "unknown",
        title: "Correo electrónico enviado",
        type: "success",
      };
    }

    return {
      data: null,
      error: null,
      message: "No se pudo completar el inicio de sesión.",
      code: "unknown",
      title: "Error de autenticación",
      type: "error",
    };
  } catch (err) {
    const ui = getAuthErrorUI(err);
    console.log(ui.message);
    return {
      data: null,
      error: err as AuthError,
      message: ui.message,
      title: ui.title,
      code: ui.code,
      actionHint: ui.action,
      type: "error",
    };
  }
}
