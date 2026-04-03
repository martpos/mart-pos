"use server";

import { createServer } from "@/lib/supabase/server";

export type StoreNumberingRangeRow = {
  id: string;
  store_id: string;
  provider?: string;
  environment: "sandbox" | "production";
  provider_numbering_range_id?: number | string | null;
  document_type_code: string;
  prefix?: string | null;
  from_number?: number | null;
  to_number?: number | null;
  current_number?: number | null;
  resolution_number?: string | null;
  technical_key?: string | null;
  valid_from?: string | null;
  valid_until?: string | null;
  is_active: boolean;
  updated_at: string;
  total_count: number;
};

export async function getStoreNumberingRangesAction(input: {
  storeId: string;
  environment?: "sandbox" | "production" | null;
  provider?: string | null;
  documentTypeCode?: string | null;
  isActive?: boolean | null;
  limit?: number;
  offset?: number;
}) {
  if (!input.storeId) return { data: [] as StoreNumberingRangeRow[], error: null };

  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_store_numbering_ranges", {
    p_store_id: input.storeId,
    p_environment: input.environment ?? null,
    p_provider: input.provider ?? "factus",
    p_document_type_code: input.documentTypeCode ?? null,
    p_is_active: input.isActive ?? null,
    p_limit: input.limit ?? 20,
    p_offset: input.offset ?? 0,
  });

  return {
    data: (Array.isArray(data) ? data : []) as StoreNumberingRangeRow[],
    error,
  };
}
