"use server";

import { normalizePostgrestError } from "@/lib/normalize-postgrest-error";
import { createClient } from "@/lib/supabase/server";

export async function createBusiness(input: {
  name: string;
  country: string;
  city: string;
  address?: string;
  phone?: string;
  email?: string;
  logo_url?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { data: null, error: "No estás autenticado" };
  }

  const { data, error, status } = await supabase
    .from("business")
    .insert([
      {
        user_id: user.id,
        ...input,
      },
    ])
    .select()
    .single();

  if (error) {
    const norm = normalizePostgrestError(error as any, status);
    console.error(norm.dev_message);
    return { data: null, error: norm.user_message };
  }

  return { data, error };
}

export async function updateBusiness(input: {
  id: string;
  name: string;
  country: string;
  city: string;
  address?: string;
  phone?: string;
  email?: string;
  logo_url?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { data: null, error: "No estás autenticado" };
  }

  const { data, error, status } = await supabase
    .from("business")
    .update({
      ...input,
    })
    .eq("id", input.id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    const norm = normalizePostgrestError(error as any, status);
    console.error(norm.dev_message);
    return { data: null, error: norm.user_message };
  }

  return { data, error };
}
