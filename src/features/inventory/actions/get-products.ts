"use server";

import { createServer } from "@/lib/supabase/server";

export interface SerializableRpcError {
  message: string;
  code?: string | null;
  details?: string | null;
  hint?: string | null;
}

function serializeRpcError(error: unknown): SerializableRpcError {
  if (!error || typeof error !== "object") {
    return {
      message:
        typeof error === "string" && error.trim()
          ? error
          : "Unknown get_store_products error",
    };
  }

  const record = error as Record<string, unknown>;
  return {
    message:
      typeof record.message === "string" && record.message.trim()
        ? record.message
        : "Unknown get_store_products error",
    code: typeof record.code === "string" ? record.code : null,
    details: typeof record.details === "string" ? record.details : null,
    hint: typeof record.hint === "string" ? record.hint : null,
  };
}

export interface GetProductsFilters {
  search?: string;
  productId?: string | null;
  sku?: string | null;
  status?: string | null;
  isDeleted?: boolean | null;
}

export const getProductsAction = async (
  store_id: string,
  environment: "sandbox" | "production" = "sandbox",
  search: string = "",
  status: string | null = null,
  isDeleted: boolean | null = false,
  limit: number = 20,
  cursor?: { created_at: string; id: string } | null,
  extra?: Pick<GetProductsFilters, "productId" | "sku">,
) => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_store_products", {
      p_store_id: store_id,
      p_environment: environment,
      p_search: search,
      p_product_id: extra?.productId ?? null,
      p_sku: extra?.sku ?? null,
      p_status: status,
      p_is_deleted: isDeleted,
      p_limit: limit,
      ...(cursor
        ? { p_cursor_created_at: cursor.created_at, p_cursor_id: cursor.id }
        : {}),
    });

    console.log(data);

    return {
      error: error ? serializeRpcError(error) : null,
      data: Array.isArray(data) ? data : [],
    };
  } catch (error) {
    return {
      error: serializeRpcError(error),
      data: [],
    };
  }
};
