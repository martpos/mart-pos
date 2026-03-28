"use client";

import { createMposCoreClient } from "./client";
import {
  getStoredMposCoreBridgeCredentials,
  hasValidMposCoreBridgeSession,
} from "./storage";

const STORAGE_KEY = "mpos-core-bridge-preferences";

export interface MposCoreBridgePreferences {
  locale: string;
  theme: string;
}

export function getStoredMposCoreBridgePreferences() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MposCoreBridgePreferences;
  } catch {
    return null;
  }
}

export function saveMposCoreBridgePreferences(
  preferences: MposCoreBridgePreferences,
) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
}

export async function syncMposCoreBridgePreferences(
  preferences: MposCoreBridgePreferences,
) {
  saveMposCoreBridgePreferences(preferences);

  const credentials = getStoredMposCoreBridgeCredentials();
  if (!hasValidMposCoreBridgeSession(credentials)) {
    return;
  }

  const client = createMposCoreClient({
    baseUrl: credentials?.bridgeUrl,
    token: credentials?.token,
    tokenHeader: credentials?.tokenHeader,
  });

  await client.patchBridgeConfig(preferences);
}
