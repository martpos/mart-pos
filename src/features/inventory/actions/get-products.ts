"use server";

import { createServer } from "@/lib/supabase/server";

export const getProductsAction = async (
  store_id: string,
  environment: "sandbox" | "production" = "sandbox",
  search: string = "",
  status: string | null = null,
  isDeleted: boolean | null = false,
  limit: number = 20,
  cursor?: { created_at: string; id: string } | null,
) => {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_store_products", {
    p_store_id: store_id,
    p_environment: environment,
    p_search: search,
    p_status: status,
    p_is_deleted: isDeleted,
    p_limit: limit,
    ...(cursor
      ? { p_cursor_created_at: cursor.created_at, p_cursor_id: cursor.id }
      : {}),
  });

  return { error, data: data || [] };
};
