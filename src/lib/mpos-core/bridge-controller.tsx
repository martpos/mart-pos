"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCurrentLocale } from "next-i18n-router/client";
import { useTheme } from "next-themes";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import i18nConfig from "@/i18n-config";
import {
  useBridgeDefaultPrinterQuery,
  useBridgeHealthQuery,
  useBridgePairingStatusQuery,
  useBridgePrintersQuery,
  useForgetBridgeMutation,
  usePrintBridgeReceiptMutation,
  usePrintBridgeTestMutation,
  useRefreshBridgePrintersMutation,
  useSetBridgeDefaultPrinterMutation,
} from "@/hooks/use-mpos-core-bridge";
import {
  getMposCoreErrorDisplayMessage,
  isMissingDefaultPrinterError,
  getMposCoreErrorTranslationKey,
} from "@/lib/mpos-core/error-copy";
import {
  autoPairMposCoreBridge,
  exchangeMposCorePairingCode,
  persistMposCoreBridgeCredentials,
} from "@/lib/mpos-core/pairing";
import {
  getStoredMposCoreBridgePreferences,
  saveMposCoreBridgePreferences,
  syncMposCoreBridgePreferences,
} from "@/lib/mpos-core/preferences";
import {
  clearStoredMposCoreBridgeCredentials,
  getStoredMposCoreBridgeCredentials,
  hasValidMposCoreBridgeSession,
  invalidateStoredMposCoreBridgeToken,
  type MposCoreBridgeCredentials,
} from "@/lib/mpos-core/storage";
import {
  applyBridgeRealtimePayload,
  connectBridgeEvents,
  createBridgeEventsUrl,
} from "@/lib/mpos-core/realtime";
import type { BridgePrinter } from "@/lib/mpos-core/client";
import type { ReceiptDocumentPayload } from "@/lib/mpos-core/types";
import type { BootstrapPayload, BridgeRealtimeEvent } from "@/types/bootstrap";

const DEFAULT_BRIDGE_URL =
  process.env.NEXT_PUBLIC_MPOS_CORE_BASE_URL || "http://127.0.0.1:45123";
const EMPTY_PRINTERS: BridgePrinter[] = [];

export type BridgeUiState =
  | "bridge_unavailable"
  | "bridge_ready_unlinked"
  | "pairing_active"
  | "pairing_pending"
  | "bridge_linked"
  | "token_invalid"
  | "print_failed";

export type BridgeScreenState = "unpaired" | "pairing" | "paired";

interface BridgeControllerValue {
  bridgeUrl: string;
  credentials: MposCoreBridgeCredentials | null;
  defaultPrinter: BridgePrinter | null;
  printers: BridgePrinter[];
  screenState: BridgeScreenState;
  isConnected: boolean;
  isLinked: boolean;
  isAutoPairing: boolean;
  isManualPairing: boolean;
  pairRequested: boolean;
  uiState: BridgeUiState;
  uiStateVariant: "secondary" | "outline" | "destructive";
  bridgeErrorKey: string | null;
  bridgeErrorMessage: string | null;
  bridgeErrorTitleKey: string;
  pairingRecoveryKey: string | null;
  manualCode: string;
  isManualPairDialogOpen: boolean;
  setIsManualPairDialogOpen: (value: boolean) => void;
  setManualCode: (value: string) => void;
  handleRefreshAll: () => Promise<void>;
  handleRefreshPrinters: () => Promise<void>;
  handleSetDefaultPrinter: (printerId: string) => Promise<void>;
  handlePrintTest: (printerId?: string) => Promise<void>;
  handlePrintSampleReceipt: (printerId?: string) => Promise<void>;
  handleManualPairing: () => Promise<void>;
  handleForgetBridge: () => Promise<void>;
  forgetBridgePending: boolean;
  refreshAllPending: boolean;
  refreshPrintersPending: boolean;
  setDefaultPrinterPending: boolean;
  printTestPending: boolean;
  printReceiptPending: boolean;
  printCooldownActive: boolean;
}

const BridgeControllerContext = createContext<BridgeControllerValue | null>(
  null,
);

function getClientBrowser() {
  if (typeof navigator === "undefined") return "Unknown browser";
  const userAgent = navigator.userAgent;

  if (userAgent.includes("Edg/")) return "Edge";
  if (userAgent.includes("Chrome/")) return "Chrome";
  if (userAgent.includes("Firefox/")) return "Firefox";
  if (userAgent.includes("Safari/") && !userAgent.includes("Chrome/")) {
    return "Safari";
  }

  return "Unknown browser";
}

function buildSampleReceiptPayload(printerId?: string): ReceiptDocumentPayload {
  return {
    printerId,
    document: {
      type: "receipt",
      paperWidthMm: 80,
      contentBlocks: [
        { type: "text", value: "Mart POS", align: "center", bold: true },
        {
          type: "text",
          value: "Bridge receipt demo",
          align: "left",
          bold: false,
        },
        { type: "divider" },
        {
          type: "item",
          name: "Coca Cola 1.5L",
          qty: 2,
          unitPrice: 4500,
          total: 9000,
        },
        { type: "divider" },
        {
          type: "totals",
          subtotal: 9000,
          tax: 0,
          grand_total: 9000,
        },
        { type: "qr", value: "https://martpos.app/receipt/demo" },
        {
          type: "barcode",
          value: "10010012200",
          symbology: "code128",
          height: 80,
          showText: false,
          fullWidth: true,
        },
        { type: "cut" },
      ],
    },
  };
}

export function MposCoreBridgeProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation("settings");
  const currentLocale = useCurrentLocale(i18nConfig) ?? "es";
  const { theme } = useTheme();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [credentials, setCredentials] =
    useState<MposCoreBridgeCredentials | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [isManualPairDialogOpen, setIsManualPairDialogOpen] = useState(false);
  const [pairingErrorKey, setPairingErrorKey] = useState<string | null>(null);
  const [pairingErrorMessage, setPairingErrorMessage] = useState<string | null>(
    null,
  );
  const [pairingRecoveryKey, setPairingRecoveryKey] = useState<string | null>(
    null,
  );
  const [isAutoPairing, setIsAutoPairing] = useState(false);
  const [isManualPairing, setIsManualPairing] = useState(false);
  const [refreshAllPending, setRefreshAllPending] = useState(false);
  const [lastActionErrorKey, setLastActionErrorKey] = useState<string | null>(
    null,
  );
  const [lastActionErrorMessage, setLastActionErrorMessage] = useState<
    string | null
  >(null);
  const [printCooldownActive, setPrintCooldownActive] = useState(false);
  const autoPairStartedRef = useRef(false);
  const printCooldownTimerRef = useRef<number | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const shouldReconnectSocketRef = useRef(true);
  const lastSyncedPreferencesRef = useRef<string | null>(null);

  const bridgeTheme =
    theme === "light" || theme === "dark" ? theme : "system";

  useEffect(() => {
    setCredentials(getStoredMposCoreBridgeCredentials());
  }, []);

  useEffect(() => {
    const stored = getStoredMposCoreBridgePreferences();
    const nextPreferences = {
      locale: stored?.locale || currentLocale,
      theme: stored?.theme || bridgeTheme,
    };

    saveMposCoreBridgePreferences(nextPreferences);
  }, [bridgeTheme, currentLocale]);

  useEffect(() => {
    return () => {
      if (printCooldownTimerRef.current != null) {
        window.clearTimeout(printCooldownTimerRef.current);
      }
      if (reconnectTimerRef.current != null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      socketRef.current?.close();
    };
  }, []);

  const pairRequested = searchParams.get("bridge_pair") === "1";
  const queryBridgeUrl = searchParams.get("bridge_url");
  const bridgeUrl =
    queryBridgeUrl || credentials?.bridgeUrl || DEFAULT_BRIDGE_URL;
  const hasStoredCredentials = hasValidMposCoreBridgeSession(credentials);

  const handleAuthInvalid = useCallback(() => {
    invalidateStoredMposCoreBridgeToken();
    setCredentials(null);
    setPairingErrorKey("agent-card.error_auth_invalid");
    setPairingErrorMessage(null);
    setPairingRecoveryKey("agent-card.open_new_pairing_session");
    setLastActionErrorKey(null);
    setLastActionErrorMessage(null);
    toast.error(t("agent-card.repair_required"));
  }, [t]);

  const clientOptions = useMemo(
    () => ({
      baseUrl: bridgeUrl,
      token: credentials?.token,
      tokenHeader: credentials?.tokenHeader,
      onAuthInvalid: handleAuthInvalid,
    }),
    [
      bridgeUrl,
      credentials?.token,
      credentials?.tokenHeader,
      handleAuthInvalid,
    ],
  );
  const queryScope = `${bridgeUrl}:${credentials?.tokenHeader ?? ""}:${credentials?.token ?? ""}`;

  const healthQuery = useBridgeHealthQuery(clientOptions, queryScope);
  const isConnected =
    healthQuery.isSuccess &&
    healthQuery.data?.ok !== false &&
    healthQuery.data?.status !== "disconnected";
  const pairingStatusQuery = useBridgePairingStatusQuery(
    isConnected && !hasStoredCredentials,
    clientOptions,
    queryScope,
  );
  const printersQuery = useBridgePrintersQuery(
    isConnected && hasStoredCredentials,
    clientOptions,
    queryScope,
  );
  const defaultPrinterQuery = useBridgeDefaultPrinterQuery(
    isConnected && hasStoredCredentials,
    clientOptions,
    queryScope,
  );
  const refreshPrintersMutation = useRefreshBridgePrintersMutation(
    clientOptions,
    queryScope,
  );
  const forgetBridgeMutation = useForgetBridgeMutation(
    clientOptions,
    queryScope,
  );
  const setDefaultPrinterMutation = useSetBridgeDefaultPrinterMutation(
    clientOptions,
    queryScope,
  );
  const printTestMutation = usePrintBridgeTestMutation(
    clientOptions,
    queryScope,
  );
  const printReceiptMutation = usePrintBridgeReceiptMutation(clientOptions);

  const printers = printersQuery.data ?? EMPTY_PRINTERS;
  const screenState: BridgeScreenState = useMemo(() => {
    if (isConnected && hasStoredCredentials) {
      return "paired";
    }

    if (
      pairRequested ||
      isAutoPairing ||
      isManualPairing ||
      pairingStatusQuery.data?.active
    ) {
      return "pairing";
    }

    return "unpaired";
  }, [
    hasStoredCredentials,
    isAutoPairing,
    isConnected,
    isManualPairing,
    pairRequested,
    pairingStatusQuery.data?.active,
  ]);

  const defaultPrinter = useMemo(() => {
    if (defaultPrinterQuery.data?.printer) {
      return defaultPrinterQuery.data.printer;
    }

    if (!defaultPrinterQuery.data?.printerId) return null;

    return (
      printers.find(
        (printer) => printer.id === defaultPrinterQuery.data?.printerId,
      ) ?? null
    );
  }, [defaultPrinterQuery.data, printers]);

  const healthQueryKey = useMemo(
    () => ["mpos-core", queryScope, "health"],
    [queryScope],
  );
  const pairingStatusQueryKey = useMemo(
    () => ["mpos-core", queryScope, "pairing-status"],
    [queryScope],
  );
  const printersQueryKey = useMemo(
    () => ["mpos-core", queryScope, "printers"],
    [queryScope],
  );
  const defaultPrinterQueryKey = useMemo(
    () => ["mpos-core", queryScope, "default-printer"],
    [queryScope],
  );

  const disconnectBridgeSocket = useCallback((shouldReconnect = false) => {
    shouldReconnectSocketRef.current = shouldReconnect;
    if (reconnectTimerRef.current != null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
  }, []);

  const syncBridgeStateFromPayload = useCallback(
    (payload: BootstrapPayload) => {
      const nextPayload = applyBridgeRealtimePayload(payload);
      const bridge = nextPayload.bridge;
      const pairing = nextPayload.pairing;
      const config = nextPayload.config;
      const printersPayload = nextPayload.printers as BridgePrinter[];

      if (typeof bridge?.connected === "boolean") {
        queryClient.setQueryData(healthQueryKey, {
          ok: bridge.connected,
          status: bridge.connected ? "connected" : "disconnected",
          service: "mpos-core",
        });
      }

      if (pairing) {
        queryClient.setQueryData(pairingStatusQueryKey, {
          active: pairing.active === true,
          code:
            typeof pairing.code === "string" && pairing.code.trim()
              ? pairing.code
              : null,
        });
      }

      if (printersPayload) {
        queryClient.setQueryData(printersQueryKey, printersPayload);
      }

      const defaultPrinterId = config?.defaultPrinterId ?? null;

      if (printersPayload || defaultPrinterId != null) {
        const cachedPrinters =
          printersPayload ??
          (queryClient.getQueryData(printersQueryKey) as
            | BridgePrinter[]
            | undefined) ??
          [];
        const printerId =
          typeof defaultPrinterId === "string" ? defaultPrinterId : null;

        queryClient.setQueryData(defaultPrinterQueryKey, {
          printerId,
          printer: printerId
            ? (cachedPrinters.find((printer) => printer.id === printerId) ??
              null)
            : null,
        });
      }
    },
    [
      defaultPrinterQueryKey,
      healthQueryKey,
      pairingStatusQueryKey,
      printersQueryKey,
      queryClient,
    ],
  );

  const connectBridgeSocket = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!credentials?.bridgeUrl || !credentials?.token) return;
    if (socketRef.current?.readyState === WebSocket.OPEN) return;
    if (socketRef.current?.readyState === WebSocket.CONNECTING) return;

    shouldReconnectSocketRef.current = true;
    const socket = connectBridgeEvents(
      createBridgeEventsUrl(credentials.bridgeUrl, credentials.token),
      {
        onEvent: (message: BridgeRealtimeEvent) => {
          if (
            message.event === "snapshot" ||
            message.event === "printers.changed" ||
            message.event === "printer.connected" ||
            message.event === "printer.disconnected" ||
            message.event === "bridge.connected" ||
            message.event === "bridge.pairing" ||
            message.event === "config.updated"
          ) {
            syncBridgeStateFromPayload(message.payload);
            return;
          }

          if (message.event === "bridge.forgotten") {
            disconnectBridgeSocket(false);
            clearStoredMposCoreBridgeCredentials();
            setCredentials(null);
            setManualCode("");
            setPairingErrorKey(null);
            setPairingErrorMessage(null);
            setPairingRecoveryKey(null);
            setLastActionErrorKey(null);
            setLastActionErrorMessage(null);
            syncBridgeStateFromPayload(message.payload);
          }
        },
        onClose: () => {
          socketRef.current = null;
          if (!shouldReconnectSocketRef.current) return;

          reconnectTimerRef.current = window.setTimeout(() => {
            connectBridgeSocket();
          }, 2000);
        },
      },
    );
    socketRef.current = socket;
  }, [credentials, disconnectBridgeSocket, syncBridgeStateFromPayload]);

  useEffect(() => {
    if (
      !hasStoredCredentials ||
      !credentials?.bridgeUrl ||
      !credentials?.token
    ) {
      disconnectBridgeSocket(false);
      return;
    }

    connectBridgeSocket();

    return () => {
      disconnectBridgeSocket(false);
    };
  }, [
    connectBridgeSocket,
    credentials?.bridgeUrl,
    credentials?.token,
    disconnectBridgeSocket,
    hasStoredCredentials,
  ]);

  useEffect(() => {
    if (!pairRequested || !queryBridgeUrl || autoPairStartedRef.current) return;
    if (healthQuery.isLoading) return;
    if (!healthQuery.isSuccess) return;

    autoPairStartedRef.current = true;
    let cancelled = false;

    const run = async () => {
      setIsAutoPairing(true);
      setPairingErrorKey(null);
      setPairingErrorMessage(null);
      setPairingRecoveryKey(null);
      setLastActionErrorKey(null);
      setLastActionErrorMessage(null);

      try {
        const nextCredentials = await autoPairMposCoreBridge({
          bridgeUrl: queryBridgeUrl,
          origin: window.location.origin,
          clientBrowser: getClientBrowser(),
          locale: currentLocale,
          theme: bridgeTheme,
        });

        if (nextCredentials.originAllowed === false) {
          throw new Error("origin_rejected");
        }

        persistMposCoreBridgeCredentials(nextCredentials);

        if (!cancelled) {
          setCredentials(nextCredentials);
          const nextParams = new URLSearchParams(searchParams.toString());
          nextParams.delete("bridge_pair");
          nextParams.delete("bridge_url");
          router.replace(
            nextParams.size > 0
              ? `${pathname}?${nextParams.toString()}`
              : pathname,
          );
          toast.success(t("agent-card.pairing_auto_success"));
        }
      } catch (error) {
        if (!cancelled) {
          const translationKey =
            error instanceof Error && error.message === "origin_rejected"
              ? "agent-card.error_origin_rejected"
              : getMposCoreErrorTranslationKey(error);

          setPairingErrorKey(translationKey);
          setPairingErrorMessage(getMposCoreErrorDisplayMessage(error, t));
          setPairingRecoveryKey("agent-card.open_new_pairing_session");
          const nextParams = new URLSearchParams(searchParams.toString());
          nextParams.delete("bridge_pair");
          nextParams.delete("bridge_url");
          router.replace(
            nextParams.size > 0
              ? `${pathname}?${nextParams.toString()}`
              : pathname,
          );
        }
      } finally {
        if (!cancelled) {
          setIsAutoPairing(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [
    pairRequested,
    pathname,
    healthQuery.isLoading,
    healthQuery.isSuccess,
    queryBridgeUrl,
    router,
    searchParams,
    currentLocale,
    bridgeTheme,
    t,
  ]);

  const isAuthenticatingBridge =
    isConnected &&
    hasStoredCredentials &&
    !(printersQuery.isSuccess || defaultPrinterQuery.isSuccess) &&
    (printersQuery.isLoading ||
      defaultPrinterQuery.isLoading ||
      printersQuery.isFetching ||
      defaultPrinterQuery.isFetching);

  const bridgeErrorKey =
    pairingErrorKey ||
    (printersQuery.error
      ? getMposCoreErrorTranslationKey(printersQuery.error)
      : null) ||
    (defaultPrinterQuery.error &&
    !isMissingDefaultPrinterError(defaultPrinterQuery.error)
      ? getMposCoreErrorTranslationKey(defaultPrinterQuery.error)
      : null) ||
    (healthQuery.error
      ? getMposCoreErrorTranslationKey(healthQuery.error)
      : null);

  const bridgeErrorMessage =
    pairingErrorMessage ||
    (pairingErrorKey ? t(pairingErrorKey) : null) ||
    lastActionErrorMessage ||
    (printersQuery.error
      ? getMposCoreErrorDisplayMessage(printersQuery.error, t)
      : null) ||
    (defaultPrinterQuery.error &&
    !isMissingDefaultPrinterError(defaultPrinterQuery.error)
      ? getMposCoreErrorDisplayMessage(defaultPrinterQuery.error, t)
      : null) ||
    (healthQuery.error
      ? getMposCoreErrorDisplayMessage(healthQuery.error, t)
      : null);

  const bridgeErrorTitleKey =
    bridgeErrorKey === "agent-card.error_bridge_unavailable"
      ? "agent-card.error_title"
      : "agent-card.error_generic_title";

  const isLinked =
    hasStoredCredentials &&
    (printersQuery.isSuccess || defaultPrinterQuery.isSuccess);

  const uiState: BridgeUiState = useMemo(() => {
    if (lastActionErrorKey === "agent-card.error_print_failed") {
      return "print_failed";
    }

    if (bridgeErrorKey === "agent-card.error_auth_invalid") {
      return "token_invalid";
    }

    if (!isConnected) {
      return "bridge_unavailable";
    }

    if (pairingStatusQuery.data?.active) {
      return "pairing_active";
    }

    if (!hasStoredCredentials && !isAutoPairing && !isManualPairing) {
      return "bridge_ready_unlinked";
    }

    if (
      !hasStoredCredentials ||
      isAutoPairing ||
      isManualPairing ||
      isAuthenticatingBridge
    ) {
      return "pairing_pending";
    }

    return "bridge_linked";
  }, [
    bridgeErrorKey,
    hasStoredCredentials,
    isAutoPairing,
    isAuthenticatingBridge,
    isConnected,
    isManualPairing,
    lastActionErrorKey,
    pairingStatusQuery.data?.active,
  ]);

  const handleRefreshAll = useCallback(async () => {
    try {
      setRefreshAllPending(true);
      setLastActionErrorKey(null);
      setLastActionErrorMessage(null);
      const healthResult = await healthQuery.refetch();

      if (!healthResult.isSuccess) {
        toast.error(t("agent-card.refresh_bridge_unavailable_title"), {
          description: t("agent-card.refresh_bridge_unavailable_description"),
        });
        return;
      }

      if (hasStoredCredentials) {
        connectBridgeSocket();
        await refreshPrintersMutation.mutateAsync();
        await Promise.allSettled([
          healthQuery.refetch(),
          printersQuery.refetch(),
          defaultPrinterQuery.refetch(),
        ]);
        toast.success(t("agent-card.refresh_connected"));
        return;
      }

      const pairingResult = await pairingStatusQuery.refetch();

      if (pairingResult.data?.active) {
        toast.success(t("agent-card.refresh_pairing_active"));
        return;
      }

      toast.success(t("agent-card.refresh_unlinked"));
    } catch (error) {
      const translationKey = getMposCoreErrorTranslationKey(error);
      const message = getMposCoreErrorDisplayMessage(error, t);
      setLastActionErrorKey(translationKey);
      setLastActionErrorMessage(message);
      toast.error(message);
    } finally {
      setRefreshAllPending(false);
    }
  }, [
    connectBridgeSocket,
    defaultPrinterQuery,
    hasStoredCredentials,
    healthQuery,
    pairingStatusQuery,
    printersQuery,
    refreshPrintersMutation,
    t,
  ]);

  const handleRefreshPrinters = useCallback(async () => {
    if (!isConnected || !isLinked) {
      toast.error(t("agent-card.printers_requires_pairing"));
      return;
    }

    try {
      setLastActionErrorKey(null);
      setLastActionErrorMessage(null);
      await refreshPrintersMutation.mutateAsync();
      toast.success(t("agent-card.refresh_success"));
    } catch (error) {
      const translationKey = getMposCoreErrorTranslationKey(error);
      const message = getMposCoreErrorDisplayMessage(error, t);
      setLastActionErrorKey(translationKey);
      setLastActionErrorMessage(message);
      toast.error(message);
    }
  }, [isConnected, isLinked, refreshPrintersMutation, t]);

  const handleSetDefaultPrinter = useCallback(
    async (printerId: string) => {
      if (!isConnected || !isLinked) {
        toast.error(t("agent-card.printers_requires_pairing"));
        return;
      }

      try {
        setLastActionErrorKey(null);
        setLastActionErrorMessage(null);
        await setDefaultPrinterMutation.mutateAsync(printerId);
        toast.success(t("agent-card.set_default_success"));
      } catch (error) {
        const translationKey = getMposCoreErrorTranslationKey(error);
        const message = getMposCoreErrorDisplayMessage(error, t);
        setLastActionErrorKey(translationKey);
        setLastActionErrorMessage(message);
        toast.error(message);
      }
    },
    [isConnected, isLinked, setDefaultPrinterMutation, t],
  );

  const handlePrintTest = useCallback(
    async (printerId?: string) => {
      if (!isConnected || !isLinked) {
        toast.error(t("agent-card.printers_requires_pairing"));
        return;
      }

      if (
        printCooldownActive ||
        printTestMutation.isPending ||
        printReceiptMutation.isPending
      ) {
        toast.error(t("agent-card.print_cooldown_message"));
        return;
      }

      try {
        setPrintCooldownActive(true);
        if (printCooldownTimerRef.current != null) {
          window.clearTimeout(printCooldownTimerRef.current);
        }
        printCooldownTimerRef.current = window.setTimeout(() => {
          setPrintCooldownActive(false);
          printCooldownTimerRef.current = null;
        }, 3000);
        setLastActionErrorKey(null);
        setLastActionErrorMessage(null);
        await printTestMutation.mutateAsync(printerId);
        toast.success(t("agent-card.test_print_success"));
      } catch (error) {
        const translationKey = getMposCoreErrorTranslationKey(error);
        const message = getMposCoreErrorDisplayMessage(error, t);
        setLastActionErrorKey(translationKey);
        setLastActionErrorMessage(message);
        toast.error(message);
      }
    },
    [
      isConnected,
      isLinked,
      printCooldownActive,
      printReceiptMutation.isPending,
      printTestMutation,
      t,
    ],
  );

  const handlePrintSampleReceipt = useCallback(
    async (printerId?: string) => {
      if (!isConnected || !isLinked) {
        toast.error(t("agent-card.printers_requires_pairing"));
        return;
      }

      if (
        printCooldownActive ||
        printTestMutation.isPending ||
        printReceiptMutation.isPending
      ) {
        toast.error(t("agent-card.print_cooldown_message"));
        return;
      }

      try {
        setPrintCooldownActive(true);
        if (printCooldownTimerRef.current != null) {
          window.clearTimeout(printCooldownTimerRef.current);
        }
        printCooldownTimerRef.current = window.setTimeout(() => {
          setPrintCooldownActive(false);
          printCooldownTimerRef.current = null;
        }, 3000);
        setLastActionErrorKey(null);
        setLastActionErrorMessage(null);
        await printReceiptMutation.mutateAsync(
          buildSampleReceiptPayload(printerId),
        );
        toast.success(t("agent-card.sample_receipt_success"));
      } catch (error) {
        const translationKey = getMposCoreErrorTranslationKey(error);
        const message = getMposCoreErrorDisplayMessage(error, t);
        setLastActionErrorKey(translationKey);
        setLastActionErrorMessage(message);
        toast.error(message);
      }
    },
    [
      isConnected,
      isLinked,
      printCooldownActive,
      printReceiptMutation,
      printTestMutation.isPending,
      t,
    ],
  );

  const handleManualPairing = useCallback(async () => {
    if (!manualCode.trim()) {
      setPairingErrorKey("agent-card.manual_code_required");
      return;
    }

    setIsManualPairing(true);
    setPairingErrorKey(null);
    setPairingErrorMessage(null);
    setPairingRecoveryKey(null);
    setLastActionErrorKey(null);
    setLastActionErrorMessage(null);

    try {
      const healthResult = await healthQuery.refetch();

      if (!healthResult.isSuccess) {
        throw healthResult.error;
      }

      const nextCredentials = await exchangeMposCorePairingCode({
        bridgeUrl,
        code: manualCode.trim(),
        origin: window.location.origin,
        clientBrowser: getClientBrowser(),
        locale: currentLocale,
        theme: bridgeTheme,
      });

      if (nextCredentials.originAllowed === false) {
        throw new Error("origin_rejected");
      }

      persistMposCoreBridgeCredentials(nextCredentials);
      setCredentials(nextCredentials);
      setManualCode("");
      setIsManualPairDialogOpen(false);
      toast.success(t("agent-card.pairing_manual_success"));
    } catch (error) {
      const translationKey =
        error instanceof Error && error.message === "origin_rejected"
          ? "agent-card.error_origin_rejected"
          : getMposCoreErrorTranslationKey(error);

      setPairingErrorKey(translationKey);
      setPairingErrorMessage(getMposCoreErrorDisplayMessage(error, t));
      setPairingRecoveryKey("agent-card.open_new_pairing_session");
      setManualCode("");
      toast.error(getMposCoreErrorDisplayMessage(error, t));
    } finally {
      setIsManualPairing(false);
    }
  }, [bridgeTheme, bridgeUrl, currentLocale, healthQuery, manualCode, t]);

  useEffect(() => {
    const preferencesKey = `${currentLocale}:${bridgeTheme}:${hasStoredCredentials ? "paired" : "unpaired"}`;
    if (lastSyncedPreferencesRef.current === preferencesKey) {
      return;
    }

    saveMposCoreBridgePreferences({
      locale: currentLocale,
      theme: bridgeTheme,
    });

    if (!hasStoredCredentials || !isConnected) {
      lastSyncedPreferencesRef.current = preferencesKey;
      return;
    }

    lastSyncedPreferencesRef.current = preferencesKey;
    void syncMposCoreBridgePreferences({
      locale: currentLocale,
      theme: bridgeTheme,
    }).catch(() => {
      lastSyncedPreferencesRef.current = null;
    });
  }, [bridgeTheme, currentLocale, hasStoredCredentials, isConnected]);

  const handleForgetBridge = useCallback(async () => {
    try {
      setPairingErrorKey(null);
      setPairingErrorMessage(null);
      setPairingRecoveryKey(null);
      setLastActionErrorKey(null);
      setLastActionErrorMessage(null);

      if (hasStoredCredentials) {
        disconnectBridgeSocket(false);
        await forgetBridgeMutation.mutateAsync();
      }

      disconnectBridgeSocket(false);
      clearStoredMposCoreBridgeCredentials();
      setCredentials(null);
      setManualCode("");
      toast.success(t("agent-card.forget_bridge_success"));
    } catch (error) {
      const translationKey = getMposCoreErrorTranslationKey(error);
      const message = getMposCoreErrorDisplayMessage(error, t);
      setLastActionErrorKey(translationKey);
      setLastActionErrorMessage(message);
      toast.error(message);
    }
  }, [disconnectBridgeSocket, forgetBridgeMutation, hasStoredCredentials, t]);

  const value = useMemo<BridgeControllerValue>(
    () => ({
      bridgeUrl,
      credentials,
      defaultPrinter,
      printers,
      screenState,
      isConnected,
      isLinked,
      isAutoPairing,
      isManualPairing,
      pairRequested,
      uiState,
      uiStateVariant:
        uiState === "bridge_linked"
          ? "secondary"
          : uiState === "pairing_pending" ||
              uiState === "pairing_active" ||
              uiState === "bridge_ready_unlinked"
            ? "outline"
            : "destructive",
      bridgeErrorKey,
      bridgeErrorMessage,
      bridgeErrorTitleKey,
      pairingRecoveryKey,
      manualCode,
      isManualPairDialogOpen,
      setIsManualPairDialogOpen,
      setManualCode,
      handleRefreshAll,
      handleRefreshPrinters,
      handleSetDefaultPrinter,
      handlePrintTest,
      handlePrintSampleReceipt,
      handleManualPairing,
      handleForgetBridge,
      forgetBridgePending: forgetBridgeMutation.isPending,
      refreshAllPending,
      refreshPrintersPending: refreshPrintersMutation.isPending,
      setDefaultPrinterPending: setDefaultPrinterMutation.isPending,
      printTestPending: printTestMutation.isPending,
      printReceiptPending: printReceiptMutation.isPending,
      printCooldownActive,
    }),
    [
      bridgeErrorKey,
      bridgeErrorMessage,
      bridgeErrorTitleKey,
      bridgeUrl,
      credentials,
      defaultPrinter,
      screenState,
      handleForgetBridge,
      forgetBridgeMutation.isPending,
      refreshAllPending,
      handleManualPairing,
      handlePrintSampleReceipt,
      handlePrintTest,
      handleRefreshAll,
      handleRefreshPrinters,
      handleSetDefaultPrinter,
      isAutoPairing,
      isConnected,
      isLinked,
      isManualPairing,
      isManualPairDialogOpen,
      manualCode,
      pairRequested,
      pairingRecoveryKey,
      printers,
      printCooldownActive,
      printReceiptMutation.isPending,
      printTestMutation.isPending,
      refreshPrintersMutation.isPending,
      setDefaultPrinterMutation.isPending,
      uiState,
    ],
  );

  return (
    <BridgeControllerContext.Provider value={value}>
      {children}
    </BridgeControllerContext.Provider>
  );
}

export function useMposCoreBridgeController() {
  const context = useContext(BridgeControllerContext);

  if (!context) {
    throw new Error(
      "useMposCoreBridgeController must be used within MposCoreBridgeProvider.",
    );
  }

  return context;
}
