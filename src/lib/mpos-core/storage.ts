"use client";

const STORAGE_KEY = "mpos-core-bridge-credentials";

export interface MposCoreBridgeCredentials {
  bridgeUrl: string;
  token: string;
  tokenHeader: string;
  allowedOrigin?: string | null;
  originAllowed?: boolean | null;
  clientBrowser?: string | null;
  clientMachine?: string | null;
  pairedAt?: string | null;
  lastConnectionState?: "unpaired" | "pairing" | "paired" | "degraded" | null;
}

export function hasValidMposCoreBridgeSession(
  credentials?: Partial<MposCoreBridgeCredentials> | null,
) {
  return Boolean(
    credentials?.bridgeUrl?.trim() &&
      credentials?.token?.trim() &&
      credentials?.tokenHeader?.trim(),
  );
}

function safeParse(value: string | null) {
  if (!value) return null;

  try {
    return JSON.parse(value) as MposCoreBridgeCredentials;
  } catch {
    return null;
  }
}

export function getStoredMposCoreBridgeCredentials() {
  if (typeof window === "undefined") return null;
  return safeParse(window.localStorage.getItem(STORAGE_KEY));
}

export function hasStoredMposCoreBridgeCredentials() {
  const credentials = getStoredMposCoreBridgeCredentials();

  return hasValidMposCoreBridgeSession(credentials);
}

export function saveMposCoreBridgeCredentials(
  credentials: MposCoreBridgeCredentials,
) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
}

export function clearStoredMposCoreBridgeCredentials() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function invalidateStoredMposCoreBridgeToken() {
  clearStoredMposCoreBridgeCredentials();
}
