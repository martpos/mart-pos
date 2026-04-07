"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getStoredPOSDeviceConfig,
  hasStoredPOSDeviceConfig,
  POS_DEVICE_CONFIG_CHANGED_EVENT,
  POS_DEVICE_CONFIG_STORAGE_KEY,
  readPOSDeviceConfig,
  savePOSDeviceConfig,
  setPreferredDeviceEntryMode,
  type POSDeviceConfig,
  type POSDeviceEntryMode,
} from "../lib/device-mode";

export function usePOSDeviceMode() {
  const [config, setConfig] = useState<POSDeviceConfig>(() =>
    readPOSDeviceConfig(),
  );
  const [hasStoredConfig, setHasStoredConfig] = useState<boolean>(() =>
    hasStoredPOSDeviceConfig(),
  );

  const refresh = useCallback(() => {
    setConfig(readPOSDeviceConfig());
    setHasStoredConfig(hasStoredPOSDeviceConfig());
  }, []);

  useEffect(() => {
    const onConfigChanged = () => refresh();

    window.addEventListener(POS_DEVICE_CONFIG_CHANGED_EVENT, onConfigChanged);
    window.addEventListener("storage", onConfigChanged);

    return () => {
      window.removeEventListener(
        POS_DEVICE_CONFIG_CHANGED_EVENT,
        onConfigChanged,
      );
      window.removeEventListener("storage", onConfigChanged);
    };
  }, [refresh]);

  const update = useCallback(
    (patch: Partial<Omit<POSDeviceConfig, "version" | "deviceId" | "updatedAt">>) => {
      const next = savePOSDeviceConfig(patch);
      setConfig(next);
      setHasStoredConfig(true);
      return next;
    },
    [],
  );

  const setPreferredEntryMode = useCallback((mode: POSDeviceEntryMode) => {
    const next = setPreferredDeviceEntryMode(mode);
    setConfig(next);
    setHasStoredConfig(true);
    return next;
  }, []);

  const clearStoredConfig = useCallback(() => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(POS_DEVICE_CONFIG_STORAGE_KEY);
    setConfig(readPOSDeviceConfig());
    setHasStoredConfig(false);
  }, []);

  return {
    config,
    hasStoredConfig,
    storedConfig: getStoredPOSDeviceConfig(),
    refresh,
    update,
    setPreferredEntryMode,
    clearStoredConfig,
  };
}
