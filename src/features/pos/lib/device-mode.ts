"use client";

import { getOrCreateDeviceId } from "@/lib/device/device-id";

export const POS_DEVICE_CONFIG_STORAGE_KEY = "martpos_pos_device_config_v1";
export const POS_DEVICE_CONFIG_VERSION = 1;
export const POS_DEVICE_CONFIG_CHANGED_EVENT = "martpos:pos-device-config-changed";
export const POS_AUTO_LOCK_TIMEOUT_OPTIONS = [10, 30, 60] as const;
export const POS_DEFAULT_AUTO_LOCK_TIMEOUT_SECONDS = 30;

export type POSDeviceEntryMode = "pos" | "admin";
export type POSDeviceUsageMode = "personal" | "shared";

export interface POSDeviceConfig {
  version: number;
  deviceId: string;
  preferredEntryMode: POSDeviceEntryMode;
  usageMode: POSDeviceUsageMode;
  requireEmployeePin: boolean;
  autoLockTimeoutSeconds: number;
  updatedAt: string;
}

export interface POSResolvedSecurityPolicy {
  usageMode: POSDeviceUsageMode;
  requireEmployeePin: boolean;
  autoLockTimeoutSeconds: number;
  backendForcedShared: boolean;
}

function nowIso() {
  return new Date().toISOString();
}

function clampAutoLockTimeout(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return POS_DEFAULT_AUTO_LOCK_TIMEOUT_SECONDS;
  const normalized = Math.floor(parsed);
  return POS_AUTO_LOCK_TIMEOUT_OPTIONS.includes(
    normalized as (typeof POS_AUTO_LOCK_TIMEOUT_OPTIONS)[number],
  )
    ? normalized
    : POS_DEFAULT_AUTO_LOCK_TIMEOUT_SECONDS;
}

function normalizeEntryMode(value: unknown): POSDeviceEntryMode {
  return value === "admin" ? "admin" : "pos";
}

function normalizeUsageMode(value: unknown): POSDeviceUsageMode {
  return value === "shared" ? "shared" : "personal";
}

function normalizeBoolean(value: unknown, fallback: boolean) {
  if (typeof value === "boolean") return value;
  return fallback;
}

function createDefaultConfig(): POSDeviceConfig {
  return {
    version: POS_DEVICE_CONFIG_VERSION,
    deviceId: getOrCreateDeviceId(),
    preferredEntryMode: "pos",
    usageMode: "personal",
    requireEmployeePin: false,
    autoLockTimeoutSeconds: POS_DEFAULT_AUTO_LOCK_TIMEOUT_SECONDS,
    updatedAt: nowIso(),
  };
}

function normalizeConfig(raw: unknown): POSDeviceConfig {
  const fallback = createDefaultConfig();
  const source =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  return {
    version: POS_DEVICE_CONFIG_VERSION,
    deviceId:
      typeof source.deviceId === "string" && source.deviceId
        ? source.deviceId
        : fallback.deviceId,
    preferredEntryMode: normalizeEntryMode(source.preferredEntryMode),
    usageMode: normalizeUsageMode(source.usageMode),
    requireEmployeePin: normalizeBoolean(source.requireEmployeePin, false),
    autoLockTimeoutSeconds: clampAutoLockTimeout(source.autoLockTimeoutSeconds),
    updatedAt:
      typeof source.updatedAt === "string" && source.updatedAt
        ? source.updatedAt
        : fallback.updatedAt,
  };
}

function readStorageValue(): unknown | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(POS_DEVICE_CONFIG_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStorageValue(value: POSDeviceConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    POS_DEVICE_CONFIG_STORAGE_KEY,
    JSON.stringify(value),
  );
  window.dispatchEvent(new CustomEvent(POS_DEVICE_CONFIG_CHANGED_EVENT));
}

export function hasStoredPOSDeviceConfig() {
  if (typeof window === "undefined") return false;
  return !!window.localStorage.getItem(POS_DEVICE_CONFIG_STORAGE_KEY);
}

export function getStoredPOSDeviceConfig(): POSDeviceConfig | null {
  const raw = readStorageValue();
  if (!raw) return null;
  return normalizeConfig(raw);
}

export function clearStoredPOSDeviceConfig() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(POS_DEVICE_CONFIG_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(POS_DEVICE_CONFIG_CHANGED_EVENT));
}

export function readPOSDeviceConfig(): POSDeviceConfig {
  const stored = getStoredPOSDeviceConfig();
  return stored ?? createDefaultConfig();
}

export function savePOSDeviceConfig(
  patch: Partial<Omit<POSDeviceConfig, "version" | "deviceId" | "updatedAt">>,
): POSDeviceConfig {
  const current = readPOSDeviceConfig();
  const nextUsageMode = normalizeUsageMode(patch.usageMode ?? current.usageMode);
  const nextPreferredEntryMode = normalizeEntryMode(
    patch.preferredEntryMode ?? current.preferredEntryMode,
  );
  const next: POSDeviceConfig = {
    ...current,
    preferredEntryMode: nextPreferredEntryMode,
    usageMode: nextUsageMode,
    requireEmployeePin: normalizeBoolean(
      patch.requireEmployeePin,
      current.requireEmployeePin,
    ),
    autoLockTimeoutSeconds: clampAutoLockTimeout(
      patch.autoLockTimeoutSeconds ?? current.autoLockTimeoutSeconds,
    ),
    version: POS_DEVICE_CONFIG_VERSION,
    deviceId: current.deviceId || getOrCreateDeviceId(),
    updatedAt: nowIso(),
  };

  writeStorageValue(next);
  return next;
}

export function setPreferredDeviceEntryMode(mode: POSDeviceEntryMode) {
  if (mode === "admin") {
    return savePOSDeviceConfig({
      preferredEntryMode: "admin",
      usageMode: "personal",
      requireEmployeePin: false,
    });
  }
  return savePOSDeviceConfig({ preferredEntryMode: "pos" });
}

export function resolvePOSSecurityPolicy(
  config: POSDeviceConfig,
  activeEmployeesCount: number,
): POSResolvedSecurityPolicy {
  if (activeEmployeesCount <= 1) {
    return {
      usageMode: "personal",
      requireEmployeePin: false,
      autoLockTimeoutSeconds: clampAutoLockTimeout(config.autoLockTimeoutSeconds),
      backendForcedShared: false,
    };
  }

  if (config.preferredEntryMode === "admin") {
    return {
      usageMode: "personal",
      requireEmployeePin: false,
      autoLockTimeoutSeconds: clampAutoLockTimeout(config.autoLockTimeoutSeconds),
      backendForcedShared: false,
    };
  }
  const usageMode = normalizeUsageMode(config.usageMode);
  const requireEmployeePin =
    usageMode === "shared"
      ? true
      : normalizeBoolean(config.requireEmployeePin, false);

  return {
    usageMode,
    requireEmployeePin,
    autoLockTimeoutSeconds: clampAutoLockTimeout(config.autoLockTimeoutSeconds),
    backendForcedShared: false,
  };
}
