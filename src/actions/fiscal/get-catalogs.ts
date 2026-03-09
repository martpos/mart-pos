"use server";

import { createServer } from "@/lib/supabase/server";

export type FeMunicipality = {
  id: number;
  name: string;
  department?: string | null;
  code?: string | null;
};

export async function getFeMunicipalitiesAction(input: {
  query: string;
  limit?: number;
  offset?: number;
}) {
  const query = input.query.trim();
  if (query.length < 2) return [];
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_fe_municipalities", {
    p_search: query,
    p_limit: input.limit ?? 50,
    p_offset: input.offset ?? 0,
  });

  if (error || !Array.isArray(data)) return [];

  return data.map((row: any) => ({
    id: Number(row.id),
    name: String(row.name ?? ""),
    department: row.department ? String(row.department) : null,
    code: row.code ? String(row.code) : null,
  })) as FeMunicipality[];
}

// Backward-compatible alias for existing callers.
export const searchFactusMunicipalitiesAction = getFeMunicipalitiesAction;
