"use server";

import { normalizePostgrestError } from "@/lib/normalize-postgrest-error";
import { createClient } from "@/lib/supabase/server";

type ListOptions = {
  search?: string;
  limit?: number;
  offset?: number;
};

type Inventory = {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export async function getBusinessInventories(opts: ListOptions): Promise<{
  data: Inventory[] | null;
  count: number | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { data: null, count: null, error: "No estás autenticado" };
  }

  const limit = Math.max(1, opts.limit ?? 20);
  const offset = Math.max(0, opts.offset ?? 0);

  let query = supabase
    .from("inventories")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (opts.search && opts.search.trim()) {
    const q = opts.search.trim();
    query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  }

  const { data, count, error, status } = await query;

  if (error) {
    const norm = normalizePostgrestError(error as any, status);
    console.error(norm.dev_message);
    return { data: null, error: norm.user_message, count: null };
  }

  return {
    data: (data as Inventory[]) ?? null,
    count: count ?? null,
    error,
  };
}

export async function createInventoryAction(formData: {
  name: string;
  description: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { ok: false, error: "No estás autenticado" };
  }

  const name = formData.name;
  const description = formData.description;

  const { data: business, error: bizError } = await supabase
    .from("business")
    .select("id")
    .maybeSingle<{ id: string }>();

  if (bizError) {
    return { data: null, error: "Error al consultar tu negocio" };
  }

  if (!business?.id) {
    return {
      data: null,
      error: "Primero debes crear un negocio antes de registrar inventarios",
    };
  }

  const { data, error, status } = await supabase
    .from("inventories")
    .insert([{ business_id: business?.id, name, description }])
    .select()
    .single();

  if (error) {
    const norm = normalizePostgrestError(error as any, status);
    console.error(norm.dev_message);
    return { data: null, error: norm.user_message };
  }

  return { data, error: null };
}
