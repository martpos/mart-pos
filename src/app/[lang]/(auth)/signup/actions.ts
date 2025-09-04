// actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type { AuthError, Session, User } from "@supabase/supabase-js";

type State = {
  data: {
    user: User | null;
    session: Session | null;
  };
  error: AuthError | null;
  status?: "ok" | "verify" | "duplicate" | "error";
  message?: string;
};

export async function signup(
  prevState: State,
  formData: FormData
): Promise<State> {
  const supabase = await createClient();
  const form = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { data, error } = await supabase.auth.signUp(form);

  if (error) {
    return {
      data: { user: null, session: null },
      error,
      status: "error",
      message: error.message,
    };
  }

  const user = data.user;
  const session = data.session;
  const identities = Array.isArray(user?.identities) ? user!.identities : [];

  if (user && !session && identities.length === 0) {
    return {
      data: { user: null, session: null },
      error: null,
      status: "duplicate",
      message:
        "Hemos recibido tu solicitud. Si hay más pasos necesarios, te lo haremos saber por correo.",
    };
  }

  if (user && !session && identities.length > 0) {
    return {
      data: { user, session: null },
      error: null,
      status: "verify",
      message: "Te enviamos un correo de verificación para continuar.",
    };
  }

  if (user && session) {
    return {
      data: { user, session },
      error: null,
      status: "ok",
      message: "Cuenta creada exitosamente.",
    };
  }

  return {
    data: { user: null, session: null },
    error: {
      name: "UnknownError",
      message: "Unexpected signup state",
    } as AuthError,
    status: "error",
    message: "Ha ocurrido un inconveniente. Inténtalo de nuevo más tarde.",
  };
}
