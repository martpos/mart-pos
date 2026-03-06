"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { get, set } from "idb-keyval";
import { getStoreEmployeesAction } from "@/pos/actions/employees";
import { isIgnorableNavigationError } from "@/lib/errors/is-ignorable-navigation-error";

export function useEmployees(storeId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!storeId) return;
    let active = true;
    const key = `pos-employees:${storeId}`;
    get<{ data: any[] }>(key).then((cached) => {
      if (!active || !cached?.data?.length) return;
      queryClient.setQueryData(["store-employees", storeId], cached.data);
    });
    return () => {
      active = false;
    };
  }, [storeId, queryClient]);

  return useQuery({
    queryKey: ["store-employees", storeId],
    queryFn: async () => {
      if (!storeId) return [];
      try {
        const { data, error } = await getStoreEmployeesAction(storeId);
        if (error) throw new Error(error.message);
        const list = data || [];
        await set(`pos-employees:${storeId}`, { data: list });
        return list;
      } catch (err) {
        if (isIgnorableNavigationError(err)) {
          const cached = await get<{ data: any[] }>(`pos-employees:${storeId}`);
          return cached?.data ?? [];
        }
        const cached = await get<{ data: any[] }>(`pos-employees:${storeId}`);
        if (cached?.data) return cached.data;
        throw err;
      }
    },
    placeholderData: (prev) => prev,
    enabled: !!storeId,
    staleTime: 1000 * 60 * 15,
  });
}
