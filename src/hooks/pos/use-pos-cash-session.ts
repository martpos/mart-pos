"use client";

import { useCallback, useMemo } from "react";
import {
  getCashSessionKey,
  useCashRegisterStore,
} from "@/hooks/pos/use-cash-register-store";
import type { FiscalEnvironment } from "@/lib/fiscal/environment";
import { useShallow } from "zustand/shallow";
import {
  readCachedPOSContext,
  usePOSContext,
  type POSContextResult,
} from "./use-pos-context";

type SessionState = "unknown" | "open" | "closed" | "error";

export function usePOSCashSession(
  storeId: string | undefined,
  cashRegisterId: string | undefined,
  environment: FiscalEnvironment,
) {
  const { getSession } = useCashRegisterStore();
  const sessionEntry = useCashRegisterStore(
    useShallow((state) =>
      storeId && cashRegisterId
        ? (state.sessionsByKey[
            getCashSessionKey(storeId, cashRegisterId, environment)
          ] ?? null)
        : null,
    ),
  );
  const query = usePOSContext(storeId, cashRegisterId, environment, true);
  const queryData = query.data as POSContextResult | undefined;
  const cachedContext = useMemo<POSContextResult | null>(() => {
    if (!storeId || !cashRegisterId) return null;
    if (queryData) return queryData;
    return readCachedPOSContext(storeId, cashRegisterId, environment);
  }, [cashRegisterId, environment, queryData, storeId]);

  const status: SessionState = useMemo(() => {
    if (!storeId || !cashRegisterId) return "unknown";
    if (query.isError) return "error";
    const sessionStatus = cachedContext?.sessionStatus;
    if (!sessionStatus) {
      const cached = sessionEntry ?? getSession(storeId, cashRegisterId, environment);
      if (cached?.status === "open" || cached?.sessionId) return "open";
      if (cached?.status === "closed") return "closed";
      return "unknown";
    }
    return sessionStatus === "SESSION_OPEN" ? "open" : "closed";
  }, [
    cashRegisterId,
    cachedContext?.sessionStatus,
    environment,
    getSession,
    query.isError,
    sessionEntry,
    storeId,
  ]);

  const sessionId =
    cachedContext?.sessionId ??
    sessionEntry?.sessionId ??
    (storeId && cashRegisterId
      ? (getSession(storeId, cashRegisterId, environment)?.sessionId ?? null)
      : null);

  const refresh = useCallback(async () => {
    await query.refetch();
  }, [query]);

  return { status, sessionId, refresh, isLoading: query.isFetching };
}
