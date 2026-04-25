"use server";

import { loadCoMunicipalities } from "@/data/fiscal-catalogs";
import type { FiscalMunicipalityCatalogItem } from "@/types/fiscal-catalogs";

export type FeMunicipality = FiscalMunicipalityCatalogItem;

function normalizeSearchValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();
}

function matchesMunicipality(
  municipality: FeMunicipality,
  query: string,
) {
  const haystack = [municipality.name, municipality.department, municipality.code]
    .filter(Boolean)
    .map(normalizeSearchValue)
    .join(" ");

  return haystack.includes(query);
}

export async function getFeMunicipalitiesAction(input: {
  query: string;
  countryCode?: string;
  limit?: number;
  offset?: number;
}) {
  const query = input.query.trim();
  if (query.length < 2) return [];

  const countryCode = String(input.countryCode || "CO").trim().toUpperCase();
  if (countryCode !== "CO") return [];

  const normalizedQuery = normalizeSearchValue(query);
  const municipalities = await loadCoMunicipalities();
  const filtered = municipalities.filter((municipality) =>
    matchesMunicipality(municipality, normalizedQuery),
  );

  const offset = Math.max(0, input.offset ?? 0);
  const limit = Math.max(1, input.limit ?? 50);

  return filtered.slice(offset, offset + limit);
}

export async function getFeMunicipalityByIdAction(input: {
  municipalityId: number | string;
  countryCode?: string;
}) {
  const municipalityId = Number(input.municipalityId);
  if (!Number.isFinite(municipalityId) || municipalityId <= 0) return null;

  const countryCode = String(input.countryCode || "CO").trim().toUpperCase();
  if (countryCode !== "CO") return null;

  const municipalities = await loadCoMunicipalities();
  return municipalities.find((item) => item.id === municipalityId) ?? null;
}

export const searchFactusMunicipalitiesAction = getFeMunicipalitiesAction;
