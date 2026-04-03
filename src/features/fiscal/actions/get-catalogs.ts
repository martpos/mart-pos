"use server";

import { searchFactusMunicipalities } from "@/lib/fiscal/factus-client";
import { createServer } from "@/lib/supabase/server";
import { createServiceSupabase } from "@/lib/supabase/service";

export type FeMunicipality = {
  id: number;
  name: string;
  department?: string | null;
  code?: string | null;
};

export async function getFeMunicipalitiesAction(input: {
  query: string;
  countryCode?: string;
  limit?: number;
  offset?: number;
}) {
  const query = input.query.trim();
  if (query.length < 2) return [];
  const countryCode = String(input.countryCode || "CO").trim().toUpperCase();
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_fe_municipalities", {
    p_country_code: countryCode,
    p_search: query,
    p_limit: input.limit ?? 50,
    p_offset: input.offset ?? 0,
  });

  const normalizeRows = (rows: any[]) =>
    rows.map((row: any) => ({
      id: Number(row.id),
      name: String(row.name ?? ""),
      department: row.department ? String(row.department) : null,
      code: row.code ? String(row.code) : null,
    })) as FeMunicipality[];

  if (!error && Array.isArray(data) && data.length > 0) {
    return normalizeRows(data);
  }

  try {
    const remoteRows = await searchFactusMunicipalities("sandbox", query);

    if (!remoteRows.length) return [];

    const serviceSupabase = createServiceSupabase();
    await serviceSupabase.rpc("upsert_fe_municipalities", {
      p_country_code: countryCode,
      p_rows: remoteRows,
    });

    return normalizeRows(remoteRows);
  } catch {
    return [];
  }
}

export async function getFeMunicipalityByIdAction(input: {
  municipalityId: number | string;
  countryCode?: string;
}) {
  const municipalityId = Number(input.municipalityId);
  if (!Number.isFinite(municipalityId) || municipalityId <= 0) return null;
  const countryCode = String(input.countryCode || "CO").trim().toUpperCase();

  const supabase = await createServer();
  const { data, error } = await supabase
    .from("fe_municipalities")
    .select("id, name, department, code")
    .eq("country_code", countryCode)
    .eq("id", municipalityId)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: Number(data.id),
    name: String(data.name ?? ""),
    department: data.department ? String(data.department) : null,
    code: data.code ? String(data.code) : null,
  } satisfies FeMunicipality;
}

// Backward-compatible alias for existing callers.
export const searchFactusMunicipalitiesAction = getFeMunicipalitiesAction;
