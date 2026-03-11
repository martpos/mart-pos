"use client";

import { getFeMunicipalitiesAction, type FeMunicipality } from "@/actions/fiscal/get-catalogs";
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

function getQueryKey(query: string) {
  return ["fe-municipalities", normalizeQuery(query)] as const;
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

async function readCache() {
  const cached = await get<MunicipalitiesCache>(STORAGE_KEY);
  if (!cached || typeof cached !== "object") return createEmptyCache();
  return cached;
}

async function writeCache(cache: MunicipalitiesCache) {
  await set(STORAGE_KEY, {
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

export function useFeMunicipalities(query: string) {
  const queryClient = useQueryClient();
  const normalized = useMemo(() => normalizeQuery(query), [query]);

  useEffect(() => {
    let active = true;

    readCache().then((cache) => {
      if (!active || !isCacheFresh(cache)) return;
      Object.entries(cache.byQuery).forEach(([q, list]) => {
        if (!q || !Array.isArray(list) || list.length === 0) return;
        queryClient.setQueryData(getQueryKey(q), list);
      });
    });

    return () => {
      active = false;
    };
  }, [queryClient]);

  return useQuery({
    queryKey: getQueryKey(normalized),
    queryFn: async () => {
      if (normalized.length < 2) return [] as FeMunicipality[];

      const cache = await readCache();
      const cachedForQuery = cache.byQuery[normalized];

      if (Array.isArray(cachedForQuery) && cachedForQuery.length > 0 && isCacheFresh(cache)) {
        return cachedForQuery;
      }

      const list = await getFeMunicipalitiesAction({
        query: normalized,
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

      await writeCache(nextCache);
      return list;
    },
    enabled: normalized.length >= 2,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60 * 24,
    placeholderData: (previous) => previous,
  });
}

export function useFeMunicipalityLabel(municipalityId?: number | string | null) {
  const normalizedId = String(municipalityId ?? "").trim();

  return useQuery({
    queryKey: ["fe-municipality-label", normalizedId],
    queryFn: async () => {
      if (!normalizedId) return null;
      const cache = await readCache();
      return cache.byId[normalizedId] ?? null;
    },
    enabled: normalizedId.length > 0,
    staleTime: 1000 * 60 * 60,
  });
}
