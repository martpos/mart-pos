"use client";

import { useCallback, useMemo } from "react";
import {
  getCashSessionKey,
  useCashRegisterStore,
} from "@/hooks/pos/use-cash-register-store";
import type { FiscalEnvironment } from "@/lib/fiscal/environment";
import { useShallow } from "zustand/shallow";
import { readCachedPOSContext, usePOSContext } from "./use-pos-context";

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
  const cachedContext = useMemo(() => {
    if (!storeId || !cashRegisterId) return null;
    if (query.data) return query.data;
    return readCachedPOSContext(storeId, cashRegisterId, environment);
  }, [cashRegisterId, environment, query.data, storeId]);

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
