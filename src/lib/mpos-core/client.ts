"use client";

import type {
  PrinterCapabilities,
  PrinterProfile,
} from "@/types/bootstrap";
import {
  getStoredMposCoreBridgeCredentials,
  invalidateStoredMposCoreBridgeToken,
} from "./storage.ts";
import type { ReceiptDocumentPayload } from "./types.ts";

const DEFAULT_MP0S_CORE_BASE_URL = "http://127.0.0.1:45123";
const DEFAULT_TIMEOUT_MS = 5_000;

export type MposCoreErrorCode =
  | "bridge_unavailable"
  | "auth_invalid"
  | "origin_rejected"
  | "pairing_expired"
  | "timeout"
  | "print_failed"
  | "unexpected_response";

export class MposCoreError extends Error {
  code: MposCoreErrorCode;
  status: number | null;
  detail: unknown;

  constructor(
    code: MposCoreErrorCode,
    message: string,
    options?: {
      status?: number | null;
      detail?: unknown;
      cause?: unknown;
    },
  ) {
    super(message);
    this.name = "MposCoreError";
    this.code = code;
    this.status = options?.status ?? null;
    this.detail = options?.detail ?? null;
    if (options?.cause) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

function hasAuthSession(token?: string, tokenHeader?: string) {
  return Boolean(token?.trim() && tokenHeader?.trim());
}

export interface BridgeHealthResponse {
  ok?: boolean;
  status?: string;
  service?: string;
  version?: string;
  [key: string]: unknown;
}

export interface PairingStatusResponse {
  active: boolean;
  code: string | null;
  [key: string]: unknown;
}

export interface PairingExchangePayload {
  code: string;
  origin?: string;
  clientBrowser?: string;
  locale?: string;
  theme?: string;
}

export interface PairingExchangeResponse {
  token: string;
  tokenHeader: string;
  allowedOrigin?: string | null;
  originAllowed?: boolean | null;
  [key: string]: unknown;
}

export interface BridgePrinter {
  id: string;
  name: string;
  isDefault?: boolean;
  type?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  systemName?: string | null;
  serialNumber?: string | null;
  connectionType?: string | null;
  driver?: string | null;
  paperWidthMm?: string | null;
  receiptCapable?: boolean;
  isUsbDevice?: boolean;
  isSystemPrinter?: boolean;
  lastSeenAt?: string | null;
  capabilities?: PrinterCapabilities | Record<string, unknown> | null;
  profile?: PrinterProfile | Record<string, unknown> | null;
  vendorId?: string | number | null;
  productId?: string | number | null;
  connection?: string | null;
  status?: string | null;
}

export interface BridgeDefaultPrinterResponse {
  printer: BridgePrinter | null;
  printerId: string | null;
  [key: string]: unknown;
}

export interface BridgeForgetResponse {
  message: string;
  [key: string]: unknown;
}

export interface BridgeConfigPatchPayload {
  locale?: string;
  theme?: string;
}

export interface PrintBridgeTestPayload {
  printerId?: string;
}

export interface MposCoreClientOptions {
  baseUrl?: string;
  token?: string;
  tokenHeader?: string;
  timeoutMs?: number;
  origin?: string;
  fetchImpl?: typeof fetch;
  onAuthInvalid?: () => void;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  timeoutMs?: number;
  sendAuth?: boolean;
}

function normalizeBaseUrl(value?: string) {
  return (value || DEFAULT_MP0S_CORE_BASE_URL).replace(/\/+$/, "");
}

function resolveTimeoutMs(value?: number) {
  return Number.isFinite(value) && Number(value) > 0
    ? Number(value)
    : DEFAULT_TIMEOUT_MS;
}

function extractMessage(detail: unknown) {
  if (typeof detail === "string" && detail.trim()) return detail;
  if (!detail || typeof detail !== "object") return "";

  const candidates = [
    "message",
    "error",
    "detail",
    "title",
    "description",
  ] as const;

  for (const key of candidates) {
    const value = (detail as Record<string, unknown>)[key];
    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return "";
}

function looksLikeOriginRejection(detail: unknown) {
  const message = extractMessage(detail).toLowerCase();
  return message.includes("origin") || message.includes("cors");
}

function toPrinter(input: unknown): BridgePrinter | null {
  if (!input || typeof input !== "object") return null;
  const source = input as Record<string, unknown>;
  const id = source.id ?? source.printerId ?? source.printer_id;
  const name = source.name ?? source.displayName ?? source.display_name;

  if (!id || !name) return null;

  return {
    ...source,
    id: String(id),
    name: String(name),
    isDefault:
      typeof source.isDefault === "boolean"
        ? source.isDefault
        : source.is_default === true,
    type: source.type != null ? String(source.type) : null,
    manufacturer:
      source.manufacturer != null ? String(source.manufacturer) : null,
    model: source.model != null ? String(source.model) : null,
    systemName:
      source.systemName != null
        ? String(source.systemName)
        : source.system_name != null
          ? String(source.system_name)
          : null,
    serialNumber:
      source.serialNumber != null
        ? String(source.serialNumber)
        : source.serial_number != null
          ? String(source.serial_number)
          : null,
    connectionType:
      source.connectionType != null
        ? String(source.connectionType)
        : source.connection_type != null
          ? String(source.connection_type)
          : null,
    driver: source.driver != null ? String(source.driver) : null,
    paperWidthMm:
      source.paperWidthMm != null
        ? String(source.paperWidthMm)
        : source.paper_width_mm != null
          ? String(source.paper_width_mm)
          : null,
    receiptCapable:
      typeof source.receiptCapable === "boolean"
        ? source.receiptCapable
        : source.receipt_capable === true,
    isUsbDevice:
      typeof source.isUsbDevice === "boolean"
        ? source.isUsbDevice
        : source.is_usb_device === true,
    isSystemPrinter:
      typeof source.isSystemPrinter === "boolean"
        ? source.isSystemPrinter
        : source.is_system_printer === true,
    lastSeenAt:
      source.lastSeenAt != null
        ? String(source.lastSeenAt)
        : source.last_seen_at != null
          ? String(source.last_seen_at)
          : null,
    capabilities:
      source.capabilities && typeof source.capabilities === "object"
        ? (source.capabilities as Record<string, unknown>)
        : null,
    profile:
      source.profile && typeof source.profile === "object"
        ? (source.profile as Record<string, unknown>)
        : null,
    vendorId:
      source.vendorId != null
        ? (source.vendorId as string | number)
        : (source.vendor_id as string | number | null),
    productId:
      source.productId != null
        ? (source.productId as string | number)
        : (source.product_id as string | number | null),
    connection:
      source.connection != null
        ? String(source.connection)
        : source.connection_type != null
          ? String(source.connection_type)
          : null,
    status: source.status != null ? String(source.status) : null,
  };
}

function normalizePrintersResponse(detail: unknown) {
  if (Array.isArray(detail)) {
    return detail.map(toPrinter).filter(Boolean) as BridgePrinter[];
  }

  if (!detail || typeof detail !== "object") return [];

  const source = detail as Record<string, unknown>;
  const collection =
    source.printers ?? source.items ?? source.data ?? source.results;

  if (!Array.isArray(collection)) return [];

  return collection.map(toPrinter).filter(Boolean) as BridgePrinter[];
}

function normalizeDefaultPrinterResponse(
  detail: unknown,
): BridgeDefaultPrinterResponse {
  if (!detail) {
    return { printer: null, printerId: null };
  }

  if (typeof detail === "string") {
    return {
      printer: null,
      printerId: detail,
    };
  }

  if (typeof detail !== "object") {
    return { printer: null, printerId: null };
  }

  const source = detail as Record<string, unknown>;
  const printer = toPrinter(source.printer ?? source.data ?? source);
  const printerId =
    source.printerId ??
    source.printer_id ??
    source.id ??
    (printer ? printer.id : null);

  return {
    ...source,
    printer,
    printerId: printerId != null ? String(printerId) : null,
  };
}

function normalizeForgetBridgeResponse(detail: unknown): BridgeForgetResponse {
  if (!detail || typeof detail !== "object") {
    return { message: "bridge forgotten" };
  }

  const source = detail as Record<string, unknown>;
  const message = source.message;

  return {
    ...source,
    message:
      typeof message === "string" && message.trim()
        ? message
        : "bridge forgotten",
  };
}

function normalizePairingStatusResponse(detail: unknown): PairingStatusResponse {
  if (!detail || typeof detail !== "object") {
    return {
      active: false,
      code: null,
    };
  }

  const source = detail as Record<string, unknown>;
  const nested =
    (source.data && typeof source.data === "object"
      ? (source.data as Record<string, unknown>)
      : null) ??
    (source.pairing && typeof source.pairing === "object"
      ? (source.pairing as Record<string, unknown>)
      : null);

  const activeSource = nested ?? source;
  const activeValue =
    activeSource.active ??
    activeSource.isActive ??
    activeSource.is_active ??
    false;
  const codeValue =
    activeSource.code ??
    activeSource.pairingCode ??
    activeSource.pairing_code ??
    null;

  return {
    ...source,
    active: activeValue === true,
    code: codeValue != null ? String(codeValue) : null,
  };
}

function normalizePairingExchangeResponse(
  detail: unknown,
): PairingExchangeResponse {
  if (!detail || typeof detail !== "object") {
    throw new MposCoreError(
      "unexpected_response",
      "MPOS Core no devolvio credenciales validas durante el pairing.",
      { detail },
    );
  }

  const source = detail as Record<string, unknown>;
  const nested =
    (source.data && typeof source.data === "object"
      ? (source.data as Record<string, unknown>)
      : null) ??
    source;

  const token = nested.token;
  const tokenHeader = nested.tokenHeader ?? nested.token_header;
  const allowedOrigin = nested.allowedOrigin ?? nested.allowed_origin ?? null;
  const originAllowed = nested.originAllowed ?? nested.origin_allowed ?? null;

  if (typeof token !== "string" || typeof tokenHeader !== "string") {
    throw new MposCoreError(
      "unexpected_response",
      "MPOS Core no devolvio token o tokenHeader validos durante el pairing.",
      { detail },
    );
  }

  return {
    ...source,
    token,
    tokenHeader,
    allowedOrigin:
      allowedOrigin != null ? String(allowedOrigin) : null,
    originAllowed:
      typeof originAllowed === "boolean" ? originAllowed : null,
  };
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    const text = await response.text();
    return text || null;
  } catch {
    return null;
  }
}

function classifyError(params: {
  status: number;
  path: string;
  detail: unknown;
}) {
  const { status, path, detail } = params;
  const message = extractMessage(detail);

  if (status === 401 || status === 403) {
    if (looksLikeOriginRejection(detail)) {
      return new MposCoreError(
        "origin_rejected",
        message ||
          "MPOS Core rechazo el origin actual. Configura allowedOrigin = http://localhost:3000.",
        { status, detail },
      );
    }

    return new MposCoreError(
      "auth_invalid",
      message ||
        "MPOS Core rechazo las credenciales vinculadas del bridge. Se requiere volver a hacer pairing.",
      { status, detail },
    );
  }

  if (status === 408 || status === 504) {
    return new MposCoreError(
      "timeout",
      message || "MPOS Core no respondio dentro del tiempo esperado.",
      { status, detail },
    );
  }

  if (path.startsWith("/api/v1/print/")) {
    return new MposCoreError(
      "print_failed",
      message || "MPOS Core no pudo completar la impresion solicitada.",
      { status, detail },
    );
  }

  return new MposCoreError(
    "unexpected_response",
    message || "MPOS Core respondio con un error inesperado.",
    { status, detail },
  );
}

export function getMposCoreErrorCode(error: unknown): MposCoreErrorCode {
  if (error instanceof MposCoreError) return error.code;
  return "unexpected_response";
}

export function getMposCoreErrorMessage(error: unknown) {
  if (error instanceof MposCoreError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return "";
}

export function createMposCoreClient(options: MposCoreClientOptions = {}) {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const token = options.token ?? "";
  const tokenHeader = options.tokenHeader ?? "";
  const timeoutMs = resolveTimeoutMs(options.timeoutMs);
  const origin =
    options.origin ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000";
  const fetchImpl = options.fetchImpl ?? fetch;

  const request = async <T>(path: string, requestOptions: RequestOptions = {}) => {
    if (requestOptions.sendAuth !== false && !hasAuthSession(token, tokenHeader)) {
      throw new MposCoreError(
        "auth_invalid",
        "No hay una sesion local valida del bridge. Vuelve a vincular MPOS Core antes de usar rutas protegidas.",
      );
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      requestOptions.timeoutMs ?? timeoutMs,
    );

    try {
      const headers = new Headers();
      headers.set("Accept", "application/json");

      if (requestOptions.sendAuth !== false) {
        headers.set(tokenHeader, token);
      }

      if (typeof window === "undefined") {
        headers.set("Origin", origin);
      }

      if (requestOptions.body !== undefined) {
        headers.set("Content-Type", "application/json");
      }

      const response = await fetchImpl(`${baseUrl}${path}`, {
        method: requestOptions.method ?? "GET",
        headers,
        body:
          requestOptions.body !== undefined
            ? JSON.stringify(requestOptions.body)
            : undefined,
        signal: controller.signal,
        cache: "no-store",
      });
      const detail = await parseResponse(response);

      if (!response.ok) {
        if (
          requestOptions.sendAuth !== false &&
          (response.status === 401 || response.status === 403)
        ) {
          options.onAuthInvalid?.();
        }
        throw classifyError({
          status: response.status,
          path,
          detail,
        });
      }

      return detail as T;
    } catch (error) {
      if (error instanceof MposCoreError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw new MposCoreError(
          "timeout",
          "MPOS Core no respondio dentro del tiempo esperado.",
          { cause: error },
        );
      }

      if (error instanceof TypeError) {
        throw new MposCoreError(
          "bridge_unavailable",
          "No fue posible conectar con MPOS Core en el loopback local.",
          { cause: error },
        );
      }

      throw new MposCoreError(
        "unexpected_response",
        "Ocurrio un error inesperado al comunicar con MPOS Core.",
        { cause: error },
      );
    } finally {
      clearTimeout(timeoutId);
    }
  };

  return {
    checkBridgeHealth: () =>
      request<BridgeHealthResponse>("/api/v1/health", {
        sendAuth: false,
      }),

    getPairingStatus: async () =>
      normalizePairingStatusResponse(
        await request<PairingStatusResponse>("/api/v1/pairing/status", {
          sendAuth: false,
        }),
      ),

    exchangePairingCode: async (payload: PairingExchangePayload) =>
      normalizePairingExchangeResponse(
        await request<PairingExchangeResponse>("/api/v1/pairing/exchange", {
          method: "POST",
          sendAuth: false,
          body: {
            code: payload.code,
            origin: payload.origin ?? origin,
            clientBrowser: payload.clientBrowser,
            locale: payload.locale,
            theme: payload.theme,
          },
        }),
      ),

    getBridgePrinters: async () =>
      normalizePrintersResponse(await request("/api/v1/printers")),

    getBridgeDefaultPrinter: async () =>
      normalizeDefaultPrinterResponse(
        await request("/api/v1/printers/default"),
      ),

    setBridgeDefaultPrinter: async (printerId: string) =>
      normalizeDefaultPrinterResponse(
        await request("/api/v1/printers/default", {
          method: "POST",
          body: { printerId },
        }),
      ),

    refreshBridgePrinters: async () =>
      normalizePrintersResponse(
        await request("/api/v1/printers/refresh", {
          method: "POST",
        }),
      ),

    forgetBridge: async () =>
      normalizeForgetBridgeResponse(
        await request("/api/v1/bridge/forget", {
          method: "POST",
        }),
      ),

    printBridgeTest: async (printerId?: string) =>
      request("/api/v1/print/test", {
        method: "POST",
        body: printerId ? { printerId } : {},
      }),

    printBridgeReceipt: async (payload: ReceiptDocumentPayload) =>
      request("/api/v1/print/receipt", {
        method: "POST",
        body: payload,
      }),

    getBridgeConfig: async () => request("/api/v1/config"),

    patchBridgeConfig: async (payload: BridgeConfigPatchPayload) =>
      request("/api/v1/config", {
        method: "PATCH",
        body: payload,
      }),
  };
}

let defaultClient: ReturnType<typeof createMposCoreClient> | null = null;

export function getDefaultMposCoreClient() {
  const stored =
    typeof window !== "undefined"
      ? getStoredMposCoreBridgeCredentials()
      : null;

  defaultClient = createMposCoreClient({
    baseUrl: stored?.bridgeUrl || process.env.NEXT_PUBLIC_MPOS_CORE_BASE_URL,
    token: stored?.token,
    tokenHeader: stored?.tokenHeader,
    timeoutMs: Number(
      process.env.NEXT_PUBLIC_MPOS_CORE_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS,
    ),
    onAuthInvalid: invalidateStoredMposCoreBridgeToken,
  });

  return defaultClient;
}
