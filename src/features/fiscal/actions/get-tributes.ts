"use server";

import { CO_TRIBUTES } from "@/data/fiscal-catalogs";
import type { FiscalTributeCatalogItem } from "@/types/fiscal-catalogs";

export type FeTribute = FiscalTributeCatalogItem;

function normalizeSearchValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();
}

export async function getFeTributesAction(input?: {
  query?: string;
  limit?: number;
  offset?: number;
}) {
  const normalizedQuery = normalizeSearchValue(input?.query ?? "");
  const filtered = normalizedQuery
    ? CO_TRIBUTES.filter((tribute) => {
        const haystack = normalizeSearchValue(`${tribute.code} ${tribute.name}`);
        return haystack.includes(normalizedQuery);
      })
    : CO_TRIBUTES;

  const offset = Math.max(0, input?.offset ?? 0);
  const limit = Math.max(1, input?.limit ?? 200);

  return filtered.slice(offset, offset + limit);
}
