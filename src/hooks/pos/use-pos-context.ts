"use client";

import { getPOSContextAction } from "@/actions/sales";
import { getCashSessionKey, useCashRegisterStore } from "./use-cash-register-store";
import type { FiscalEnvironment } from "@/lib/fiscal/environment";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";
import {
  QueryClient,
  useQuery,
} from "@tanstack/react-query";

export type POSContextResult = {
  sessionStatus: string;
  sessionId: string | null;
  openedAt: string | null;
};

function getPOSContextQueryKey(
  storeId: string,
  cashRegisterId: string,
  environment: FiscalEnvironment,
) {
  return ["pos-context", storeId, cashRegisterId, environment] as const;
}

export async function fetchPOSContext(
  storeId: string,
  cashRegisterId: string,
  environment: FiscalEnvironment,
) {
  const { data, error } = await trackRpcCall("get_pos_context", () =>
    getPOSContextAction({
      storeId,
      cashRegisterId,
      environment,
    }),
  );

  if (error || !data) {
    throw new Error(error?.message || "POS_CONTEXT_FAILED");
  }

  return data as POSContextResult;
}

export async function fetchPOSContextWithQueryClient(
  queryClient: QueryClient,
  {
    storeId,
    cashRegisterId,
    environment,
    force = false,
  }: {
    storeId: string;
    cashRegisterId: string;
    environment: FiscalEnvironment;
    force?: boolean;
  },
) {
  if (force) {
    await queryClient.invalidateQueries({
      queryKey: getPOSContextQueryKey(storeId, cashRegisterId, environment),
      exact: true,
    });
  }

  return queryClient.fetchQuery({
    queryKey: getPOSContextQueryKey(storeId, cashRegisterId, environment),
    queryFn: () => fetchPOSContext(storeId, cashRegisterId, environment),
    staleTime: 5_000,
  });
}

export function usePOSContext(
  storeId: string | undefined,
  cashRegisterId: string | undefined,
  environment: FiscalEnvironment,
  enabled = true,
) {
  const canRun = Boolean(storeId && cashRegisterId && enabled);

  return useQuery({
    queryKey:
      canRun && storeId && cashRegisterId
        ? getPOSContextQueryKey(storeId, cashRegisterId, environment)
        : ["pos-context", "idle"],
    queryFn: async () => {
      if (!storeId || !cashRegisterId) {
        return {
          sessionStatus: "SESSION_CLOSED",
          sessionId: null,
          openedAt: null,
        } satisfies POSContextResult;
      }

      return fetchPOSContext(storeId, cashRegisterId, environment);
    },
    enabled: canRun,
    staleTime: 5_000,
    refetchOnWindowFocus: true,
    onSuccess: (data) => {
      if (!storeId || !cashRegisterId) return;
      const isOpen = data.sessionStatus === "SESSION_OPEN";
      useCashRegisterStore.getState().setSession(
        storeId,
        cashRegisterId,
        environment,
        isOpen ? "open" : "closed",
        data.sessionId ?? null,
        data.openedAt ?? null,
      );
    },
  });
}

export function readCachedPOSContext(
  storeId: string | undefined,
  cashRegisterId: string | undefined,
  environment: FiscalEnvironment,
) {
  if (!storeId || !cashRegisterId) return null;
  const session = useCashRegisterStore
    .getState()
    .sessionsByKey[getCashSessionKey(storeId, cashRegisterId, environment)];
  if (!session) return null;
  return {
    sessionStatus: session.status === "open" ? "SESSION_OPEN" : "SESSION_CLOSED",
    sessionId: session.sessionId ?? null,
    openedAt: session.openedAt ?? null,
  } satisfies POSContextResult;
}
