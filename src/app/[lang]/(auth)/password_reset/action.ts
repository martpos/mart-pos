"use server";

import { AuthErrorCode, getAuthErrorUI } from "@/lib/auth/auth-errors";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { createServer } from "@/lib/supabase/server";
import { AuthError } from "@supabase/supabase-js";
import zod, { z, ZodError } from "zod";

export type passwordResetState = {
  data: null;
  error: AuthError | null;
  message: string;
  code: AuthErrorCode | "unknown";
  title: string;
  actionHint?: string;
  type: "success" | "error" | "info";
};

const schema = zod.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Please enter valid email."),
});

export async function passwordReset(
  _prevState: passwordResetState,
  formData: FormData
): Promise<passwordResetState> {
  try {
    const supabase = await createServer();

    const email = (formData.get("email") as string) || "";

    schema.parse({
      email,
    });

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
    if (err instanceof ZodError) {
      const zErr = err.issues[0];

      return {
        data: null,
        error: null,
        message: zErr.message,
        title: "",
        code: "unknown",
        actionHint: undefined,
        type: "error",
      };
    }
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
