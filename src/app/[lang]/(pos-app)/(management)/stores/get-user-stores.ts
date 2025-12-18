import { cache } from "react";
import { createServer } from "@/lib/supabase/server";

export const getUserStores = cache(async () => {
  const supabase = await createServer();

  const { data, error } = await supabase
    .rpc("get_user_stores")
    .select("id, name, logo_url, is_active, is_owner");

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
});
