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
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  useBridgeDefaultPrinterQuery,
  useBridgeHealthQuery,
  useBridgePairingStatusQuery,
  useBridgePrintersQuery,
  usePrintBridgeReceiptMutation,
  usePrintBridgeTestMutation,
  useRefreshBridgePrintersMutation,
  useSetBridgeDefaultPrinterMutation,
} from "@/hooks/use-mpos-core-bridge";
import {
  getMposCoreErrorDisplayMessage,
  getMposCoreErrorTranslationKey,
} from "@/lib/mpos-core/error-copy";
import {
  autoPairMposCoreBridge,
  exchangeMposCorePairingCode,
  persistMposCoreBridgeCredentials,
} from "@/lib/mpos-core/pairing";
import {
  clearStoredMposCoreBridgeCredentials,
  getStoredMposCoreBridgeCredentials,
  hasValidMposCoreBridgeSession,
  invalidateStoredMposCoreBridgeToken,
  type MposCoreBridgeCredentials,
} from "@/lib/mpos-core/storage";
import type { BridgePrinter } from "@/lib/mpos-core/client";
import type { ReceiptDocumentPayload } from "@/lib/mpos-core/types";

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

interface BridgeControllerValue {
  bridgeUrl: string;
  credentials: MposCoreBridgeCredentials | null;
  defaultPrinter: BridgePrinter | null;
  printers: BridgePrinter[];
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
  handleForgetBridge: () => void;
  refreshPrintersPending: boolean;
  setDefaultPrinterPending: boolean;
  printTestPending: boolean;
  printReceiptPending: boolean;
}

const BridgeControllerContext = createContext<BridgeControllerValue | null>(null);

function buildSampleReceiptPayload(printerId?: string): ReceiptDocumentPayload {
  return {
    printerId,
    document: {
      type: "receipt",
      paperWidthMm: 80,
      content: [
        { type: "text", value: "MartPOS", align: "center", bold: true },
        { type: "text", value: "Bridge receipt demo", align: "left", bold: false },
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
          grandTotal: 9000,
        },
        { type: "qr", value: "https://martpos.app/receipt/demo" },
        {
          type: "barcode",
          value: "10010012200",
          symbology: "code128",
          height: 80,
        },
        { type: "cut" },
      ],
    },
  };
}

export function MposCoreBridgeProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation("settings");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [credentials, setCredentials] =
    useState<MposCoreBridgeCredentials | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [isManualPairDialogOpen, setIsManualPairDialogOpen] = useState(false);
  const [pairingErrorKey, setPairingErrorKey] = useState<string | null>(null);
  const [pairingErrorMessage, setPairingErrorMessage] = useState<string | null>(null);
  const [pairingRecoveryKey, setPairingRecoveryKey] = useState<string | null>(null);
  const [isAutoPairing, setIsAutoPairing] = useState(false);
  const [isManualPairing, setIsManualPairing] = useState(false);
  const [lastActionErrorKey, setLastActionErrorKey] = useState<string | null>(null);
  const [lastActionErrorMessage, setLastActionErrorMessage] = useState<string | null>(null);
  const autoPairStartedRef = useRef(false);

  useEffect(() => {
    setCredentials(getStoredMposCoreBridgeCredentials());
  }, []);

  const pairRequested = searchParams.get("bridge_pair") === "1";
  const queryBridgeUrl = searchParams.get("bridge_url");
  const bridgeUrl = queryBridgeUrl || credentials?.bridgeUrl || DEFAULT_BRIDGE_URL;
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
    [bridgeUrl, credentials?.token, credentials?.tokenHeader, handleAuthInvalid],
  );
  const queryScope = `${bridgeUrl}:${credentials?.tokenHeader ?? ""}:${credentials?.token ?? ""}`;

  const healthQuery = useBridgeHealthQuery(clientOptions, queryScope);
  const isConnected = healthQuery.isSuccess;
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
  const setDefaultPrinterMutation = useSetBridgeDefaultPrinterMutation(
    clientOptions,
    queryScope,
  );
  const printTestMutation = usePrintBridgeTestMutation(clientOptions, queryScope);
  const printReceiptMutation = usePrintBridgeReceiptMutation(clientOptions);

  const printers = printersQuery.data ?? EMPTY_PRINTERS;
  const defaultPrinter = useMemo(() => {
    if (defaultPrinterQuery.data?.printer) {
      return defaultPrinterQuery.data.printer;
    }

    if (!defaultPrinterQuery.data?.printerId) return null;

    return (
      printers.find((printer) => printer.id === defaultPrinterQuery.data?.printerId) ??
      null
    );
  }, [defaultPrinterQuery.data, printers]);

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
            nextParams.size > 0 ? `${pathname}?${nextParams.toString()}` : pathname,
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
            nextParams.size > 0 ? `${pathname}?${nextParams.toString()}` : pathname,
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
    (defaultPrinterQuery.error
      ? getMposCoreErrorTranslationKey(defaultPrinterQuery.error)
      : null) ||
    (healthQuery.error ? getMposCoreErrorTranslationKey(healthQuery.error) : null);

  const bridgeErrorMessage =
    pairingErrorMessage ||
    (pairingErrorKey ? t(pairingErrorKey) : null) ||
    lastActionErrorMessage ||
    (printersQuery.error
      ? getMposCoreErrorDisplayMessage(printersQuery.error, t)
      : null) ||
    (defaultPrinterQuery.error
      ? getMposCoreErrorDisplayMessage(defaultPrinterQuery.error, t)
      : null) ||
    (healthQuery.error ? getMposCoreErrorDisplayMessage(healthQuery.error, t) : null);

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
    const healthResult = await healthQuery.refetch();

    if (healthResult.isSuccess && hasStoredCredentials) {
      await Promise.all([printersQuery.refetch(), defaultPrinterQuery.refetch()]);
    }
  }, [defaultPrinterQuery, hasStoredCredentials, healthQuery, printersQuery]);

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

      try {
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
    [isConnected, isLinked, printTestMutation, t],
  );

  const handlePrintSampleReceipt = useCallback(
    async (printerId?: string) => {
      if (!isConnected || !isLinked) {
        toast.error(t("agent-card.printers_requires_pairing"));
        return;
      }

      try {
        setLastActionErrorKey(null);
        setLastActionErrorMessage(null);
        await printReceiptMutation.mutateAsync(buildSampleReceiptPayload(printerId));
        toast.success(t("agent-card.sample_receipt_success"));
      } catch (error) {
        const translationKey = getMposCoreErrorTranslationKey(error);
        const message = getMposCoreErrorDisplayMessage(error, t);
        setLastActionErrorKey(translationKey);
        setLastActionErrorMessage(message);
        toast.error(message);
      }
    },
    [isConnected, isLinked, printReceiptMutation, t],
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
  }, [bridgeUrl, healthQuery, manualCode, t]);

  const handleForgetBridge = useCallback(() => {
    clearStoredMposCoreBridgeCredentials();
    setCredentials(null);
    setManualCode("");
    setPairingErrorKey(null);
    setPairingErrorMessage(null);
    setPairingRecoveryKey(null);
    setLastActionErrorKey(null);
    setLastActionErrorMessage(null);
  }, []);

  const value = useMemo<BridgeControllerValue>(
    () => ({
      bridgeUrl,
      credentials,
      defaultPrinter,
      printers,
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
      refreshPrintersPending: refreshPrintersMutation.isPending,
      setDefaultPrinterPending: setDefaultPrinterMutation.isPending,
      printTestPending: printTestMutation.isPending,
      printReceiptPending: printReceiptMutation.isPending,
    }),
    [
      bridgeErrorKey,
      bridgeErrorMessage,
      bridgeErrorTitleKey,
      bridgeUrl,
      credentials,
      defaultPrinter,
      handleForgetBridge,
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
    throw new Error("useMposCoreBridgeController must be used within MposCoreBridgeProvider.");
  }

  return context;
}
