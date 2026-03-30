"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getPOSContextAction } from "@/actions/sales";
import {
  getCashSessionKey,
  useCashRegisterStore,
} from "@/hooks/pos/use-cash-register-store";
import type { FiscalEnvironment } from "@/lib/fiscal/environment";
import { useShallow } from "zustand/shallow";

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
  const initial = (() => {
    if (!storeId || !cashRegisterId) {
      return { status: "unknown" as SessionState, sessionId: null };
    }
    const cached = getSession(storeId, cashRegisterId, environment);
    if (cached?.status === "open" || cached?.sessionId) {
      return {
        status: "open" as SessionState,
        sessionId: cached?.sessionId ?? null,
      };
    }
    if (cached?.status === "closed") {
      return { status: "closed" as SessionState, sessionId: null };
    }
    return { status: "unknown" as SessionState, sessionId: null };
  })();

  const [status, setStatus] = useState<SessionState>(initial.status);
  const [sessionId, setSessionId] = useState<string | null>(initial.sessionId);
  const [isLoading, setIsLoading] = useState(false);
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!storeId || !cashRegisterId) {
      setStatus("unknown");
      setSessionId(null);
      setIsLoading(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    const { data, error } = await getPOSContextAction({
      storeId,
      cashRegisterId,
      environment,
    });

    if (requestId !== requestIdRef.current) return;

    if (error || !data) {
      setStatus("error");
      setSessionId(null);
      setIsLoading(false);
      return;
    }

    const isOpen = data.sessionStatus === "SESSION_OPEN";
    setStatus(isOpen ? "open" : "closed");
    setSessionId(data.sessionId);
    const sessionStore = useCashRegisterStore.getState();
    sessionStore.setSession(
      storeId,
      cashRegisterId,
      environment,
      isOpen ? "open" : "closed",
      data.sessionId ?? null,
      data.openedAt ?? null,
    );
    setIsLoading(false);
  }, [storeId, cashRegisterId, environment]);

  useEffect(() => {
    if (!storeId || !cashRegisterId) return;
    const cached =
      sessionEntry ?? getSession(storeId, cashRegisterId, environment);
    if (cached?.status === "open" || cached?.sessionId) {
      setStatus("open");
      setSessionId(cached?.sessionId ?? null);
    } else if (cached?.status === "closed") {
      setStatus("closed");
      setSessionId(null);
    } else {
      setStatus("unknown");
      setSessionId(null);
    }
  }, [storeId, cashRegisterId, environment, getSession, sessionEntry]);

  useEffect(() => {
    if (!storeId || !cashRegisterId) return;
    refresh();
  }, [refresh, storeId, cashRegisterId, environment]);

  return { status, sessionId, refresh, isLoading };
}
