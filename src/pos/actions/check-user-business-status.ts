"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export async function checkUserBusinessStatusAction(): Promise<{
  data: any | null;
  error: PostgrestError | null;
}> {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("check_user_business_status");
    return { data: data || null, error };
  } catch (error: any) {
    return { data: null, error };
  }
}
