"use client";

import {
  getFeMunicipalitiesAction,
  getFeMunicipalityByIdAction,
  type FeMunicipality,
} from "@/actions/fiscal/get-catalogs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { get, set } from "idb-keyval";
import { useEffect, useMemo } from "react";

const STORAGE_KEY = "fe-municipalities-cache:v1";
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7;

type MunicipalitiesCache = {
  updatedAt: number;
  byQuery: Record<string, FeMunicipality[]>;
  byId: Record<string, FeMunicipality>;
};

function normalizeQuery(value: string) {
  return value.trim().toLowerCase();
}

function normalizeCountryCode(value?: string | null) {
  return String(value || "CO").trim().toUpperCase();
}

function getStorageKey(countryCode: string) {
  return `${STORAGE_KEY}:${normalizeCountryCode(countryCode)}`;
}

function getQueryKey(query: string, countryCode: string) {
  return [
    "fe-municipalities",
    normalizeCountryCode(countryCode),
    normalizeQuery(query),
  ] as const;
}

function createEmptyCache(): MunicipalitiesCache {
  return {
    updatedAt: Date.now(),
    byQuery: {},
    byId: {},
  };
}

function isCacheFresh(cache?: MunicipalitiesCache | null) {
  if (!cache?.updatedAt) return false;
  return Date.now() - cache.updatedAt < MAX_AGE_MS;
}

async function readCache(countryCode: string) {
  const cached = await get<MunicipalitiesCache>(getStorageKey(countryCode));
  if (!cached || typeof cached !== "object") return createEmptyCache();
  return cached;
}

async function writeCache(
  countryCode: string,
  cache: MunicipalitiesCache,
) {
  await set(getStorageKey(countryCode), {
    ...cache,
    updatedAt: Date.now(),
  });
}

function mergeMunicipalities(cache: MunicipalitiesCache, list: FeMunicipality[]) {
  const byId = { ...cache.byId };
  list.forEach((municipality) => {
    byId[String(municipality.id)] = municipality;
  });
  return {
    ...cache,
    byId,
  };
}

export function useFeMunicipalities(
  query: string,
  countryCode = "CO",
) {
  const queryClient = useQueryClient();
  const normalized = useMemo(() => normalizeQuery(query), [query]);
  const normalizedCountryCode = useMemo(
    () => normalizeCountryCode(countryCode),
    [countryCode],
  );

  useEffect(() => {
    let active = true;

    readCache(normalizedCountryCode).then((cache) => {
      if (!active || !isCacheFresh(cache)) return;
      Object.entries(cache.byQuery).forEach(([q, list]) => {
        if (!q || !Array.isArray(list) || list.length === 0) return;
        queryClient.setQueryData(getQueryKey(q, normalizedCountryCode), list);
      });
    });

    return () => {
      active = false;
    };
  }, [normalizedCountryCode, queryClient]);

  return useQuery({
    queryKey: getQueryKey(normalized, normalizedCountryCode),
    queryFn: async () => {
      if (normalized.length < 2) return [] as FeMunicipality[];

      const cache = await readCache(normalizedCountryCode);
      const cachedForQuery = cache.byQuery[normalized];

      if (Array.isArray(cachedForQuery) && cachedForQuery.length > 0 && isCacheFresh(cache)) {
        return cachedForQuery;
      }

      const list = await getFeMunicipalitiesAction({
        query: normalized,
        countryCode: normalizedCountryCode,
        limit: 60,
      });

      const nextCache = mergeMunicipalities(
        {
          ...cache,
          byQuery: {
            ...cache.byQuery,
            [normalized]: list,
          },
        },
        list,
      );

      await writeCache(normalizedCountryCode, nextCache);
      return list;
    },
    enabled: normalized.length >= 2,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60 * 24,
    placeholderData: (previous) => previous,
  });
}

export function useFeMunicipalityLabel(
  municipalityId?: number | string | null,
  countryCode = "CO",
) {
  const normalizedId = String(municipalityId ?? "").trim();
  const normalizedCountryCode = normalizeCountryCode(countryCode);

  return useQuery({
    queryKey: ["fe-municipality-label", normalizedCountryCode, normalizedId],
    queryFn: async () => {
      if (!normalizedId) return null;
      const cache = await readCache(normalizedCountryCode);
      const cached = cache.byId[normalizedId] ?? null;
      if (cached) return cached;

      const remote = await getFeMunicipalityByIdAction({
        municipalityId: normalizedId,
        countryCode: normalizedCountryCode,
      });
      if (!remote) return null;

      await writeCache(
        normalizedCountryCode,
        mergeMunicipalities(cache, [remote]),
      );

      return remote;
    },
    enabled: normalizedId.length > 0,
    staleTime: 1000 * 60 * 60,
  });
}
