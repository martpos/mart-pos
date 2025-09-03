// actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type { AuthError, Session, User } from "@supabase/supabase-js";

type State = {
  data:
    | {
        user: User | null;
        session: Session | null;
      }
    | {
        user: null;
        session: null;
      };
  error: AuthError | null;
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

  const { error, data } = await supabase.auth.signUp(form);
  return { error, data };
}
