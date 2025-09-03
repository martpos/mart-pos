// actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  AuthError,
  Session,
  User,
  WeakPassword,
} from "@supabase/supabase-js";

type LoginState = {
  data:
    | {
        user: User;
        session: Session;
        weakPassword?: WeakPassword;
      }
    | {
        user: null;
        session: null;
        weakPassword?: null;
      };
  error: AuthError | null;
};

export async function login(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  });

  return {
    data,
    error,
  };
}
