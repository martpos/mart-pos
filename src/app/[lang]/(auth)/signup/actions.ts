"use server";

import { createServer } from "@/lib/supabase/server";
import type { AuthError, Session, User } from "@supabase/supabase-js";
import { getAuthErrorUI } from "@/lib/auth-errors";
import type { AuthErrorCode } from "@/lib/auth-errors";
import zod, { z, ZodError } from "zod";
import { siteConfig } from "@/lib/site-config/site-config-en";

export type SingUpState = {
  data: {
    user: User | null;
    session: Session | null;
  };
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
  password: z
    .string({
      message: "Password is required",
    })
    .min(6, "Password is too short, Please enter password.")
    .max(80),
});

export async function signup(
  _prevState: SingUpState,
  formData: FormData
): Promise<SingUpState> {
  try {
    const supabase = await createServer();

    const email = (formData.get("email") as string) || "";
    const password = (formData.get("password") as string) || "";
    const plan = (formData.get("plan") as string) || "free";

    schema.parse({
      email,
      password,
    });

    const premiumPlans = [
      "entrepreneur",
      "enterprise",
      "pro",
      "trial",
      "entrepreneur-yearly",
      "enterprise-yearly",
      "pro-yearly",
    ];
    const isPremium = premiumPlans.includes(plan);
    const baseUrl = `${siteConfig.url}${isPremium ? "/billing" : "/stores"}`;
    const params = new URLSearchParams({
      plan,
    });
    const redirectUrl = `${baseUrl}?${isPremium ? params.toString() : ""}`;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      const ui = getAuthErrorUI(error);
      return {
        data: { user: null, session: null },
        error,
        message: ui.message,
        title: ui.title,
        code: ui.code,
        actionHint: ui.action,
        type: "error",
      };
    }

    const user = data?.user ?? null;
    const session = data?.session ?? null;
    const identities = Array.isArray(user?.identities) ? user!.identities : [];

    if (user && !session && identities.length > 0) {
      return {
        data: { user, session: null },
        error: null,
        message: "Te enviamos un correo de verificación para continuar.",
        code: "email_not_confirmed",
        title: "Email no verificado",
        actionHint: "Revisa tu bandeja y confirma tu correo.",
        type: "info",
      };
    }

    if (user && !session && identities.length === 0) {
      return {
        data: { user: null, session: null },
        error: null,
        message:
          "Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.",
        code: "user_already_exists",
        title: "Usuario ya existe",
        actionHint: "Intenta iniciar sesión o recuperar tu contraseña.",
        type: "error",
      };
    }

    if (user && session) {
      return {
        data: { user, session },
        error: null,
        message: "Cuenta creada exitosamente.",
        code: "unknown",
        title: "Registro exitoso",
        actionHint: "Redirigiendo...",
        type: "success",
      };
    }

    return {
      data: { user: null, session: null },
      error: {
        name: "UnknownError",
        message: "Unexpected signup state",
      } as AuthError,
      message: "Ha ocurrido un inconveniente. Inténtalo de nuevo más tarde.",
      code: "unknown",
      title: "Error de autenticación",
      type: "error",
    };
  } catch (err) {
    const ui = getAuthErrorUI(err);

    if (err instanceof ZodError) {
      const zErr = err.issues[0];

      return {
        data: { user: null, session: null },
        error: null,
        message: zErr.message,
        title: "",
        code: "unknown",
        actionHint: undefined,
        type: "error",
      };
    }

    return {
      data: { user: null, session: null },
      error: err as AuthError,
      message: ui.message,
      title: ui.title,
      code: ui.code,
      actionHint: ui.action,
      type: "error",
    };
  }
}
