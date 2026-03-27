"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createMposCoreClient,
  type MposCoreClientOptions,
} from "@/lib/mpos-core/client";
import type { ReceiptDocumentPayload } from "@/lib/mpos-core/types";

const MPOS_CORE_QUERY_KEY = ["mpos-core"] as const;

function resolveClient(options?: MposCoreClientOptions) {
  return createMposCoreClient(options);
}

export function useRefreshBridgeAllMutation(scope = "default") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "health"],
          refetchType: "active",
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "pairing-status"],
          refetchType: "active",
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "printers"],
          refetchType: "active",
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "default-printer"],
          refetchType: "active",
        }),
      ]);
    },
  });
}

export function useBridgeHealthQuery(
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);

  return useQuery({
    queryKey: [...MPOS_CORE_QUERY_KEY, scope, "health"],
    queryFn: () => client.checkBridgeHealth(),
    retry: false,
    staleTime: 5_000,
    refetchInterval: 15_000,
  });
}

export function useBridgePrintersQuery(
  enabled: boolean,
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);

  return useQuery({
    queryKey: [...MPOS_CORE_QUERY_KEY, scope, "printers"],
    queryFn: () => client.getBridgePrinters(),
    enabled,
    retry: false,
    staleTime: 5_000,
  });
}

export function useBridgePairingStatusQuery(
  enabled: boolean,
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);

  return useQuery({
    queryKey: [...MPOS_CORE_QUERY_KEY, scope, "pairing-status"],
    queryFn: () => client.getPairingStatus(),
    enabled,
    retry: false,
    staleTime: 3_000,
    refetchInterval: enabled ? 5_000 : false,
  });
}

export function useBridgeDefaultPrinterQuery(
  enabled: boolean,
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);

  return useQuery({
    queryKey: [...MPOS_CORE_QUERY_KEY, scope, "default-printer"],
    queryFn: () => client.getBridgeDefaultPrinter(),
    enabled,
    retry: false,
    staleTime: 5_000,
  });
}

export function useSetBridgeDefaultPrinterMutation(
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (printerId: string) => client.setBridgeDefaultPrinter(printerId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "default-printer"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "printers"],
        }),
      ]);
    },
  });
}

export function useRefreshBridgePrintersMutation(
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => client.refreshBridgePrinters(),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "health"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "printers"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "default-printer"],
        }),
      ]);
    },
  });
}

export function useForgetBridgeMutation(
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => client.forgetBridge(),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "health"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "pairing-status"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "printers"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...MPOS_CORE_QUERY_KEY, scope, "default-printer"],
        }),
      ]);
    },
  });
}

export function usePrintBridgeTestMutation(
  options?: MposCoreClientOptions,
  scope = "default",
) {
  const client = resolveClient(options);

  return useMutation({
    mutationFn: (printerId?: string) => client.printBridgeTest(printerId),
  });
}

export function usePrintBridgeReceiptMutation(
  options?: MposCoreClientOptions,
) {
  const client = resolveClient(options);

  return useMutation({
    mutationFn: (payload: ReceiptDocumentPayload) =>
      client.printBridgeReceipt(payload),
  });
}
