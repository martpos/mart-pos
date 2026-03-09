"use server";

import { createServer } from "@/lib/supabase/server";

export type FeTribute = {
  id: number;
  code: string | null;
  name: string;
};

export async function getFeTributesAction(input?: {
  query?: string;
  limit?: number;
  offset?: number;
}) {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_fe_tributes", {
    p_search: input?.query?.trim() || null,
    p_limit: input?.limit ?? 200,
    p_offset: input?.offset ?? 0,
  });

  if (error || !Array.isArray(data)) return [] as FeTribute[];

  return data.map((row: any) => ({
    id: Number(row.id),
    code: row.code ? String(row.code) : null,
    name: String(row.name ?? ""),
  })) as FeTribute[];
}
