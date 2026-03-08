"use client";
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { getOrCreateDeviceId } from "@/lib/device/device-id";

interface ErrorLogStore {
  trackErrorLog: (
    errorType: string,
    message: string,
    context?: string,
    severity?: "low" | "medium" | "high" | "critical",
    errorCode?: string,
    metadata?: Record<string, any>
  ) => void;
}

export const useErrorLogStore = create<ErrorLogStore>(() => ({
  trackErrorLog: async (
    errorType,
    message,
    context = "unknown",
    severity = "medium",
    errorCode = undefined,
    metadata = {}
  ) => {
    if (process.env.NODE_ENV === "development") {
      return;
    }

    const supabase = createClient();
    const deviceId = getOrCreateDeviceId();

    const isMobile = /Mobi|Android/i.test(navigator.userAgent);
    let osName = "unknown";
    if (/Windows/i.test(navigator.userAgent)) osName = "Windows";
    else if (/Mac/i.test(navigator.userAgent)) osName = "MacOS";
    else if (/Linux/i.test(navigator.userAgent)) osName = "Linux";
    else if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) osName = "iOS";
    else if (/Android/i.test(navigator.userAgent)) osName = "Android";

    const browserName =
      navigator.userAgent.match(
        /(firefox|msie|chrome|safari|trident)/gi
      )?.[0] || "unknown";

    const metadataWithDeviceInfo = {
      ...metadata,
      os: osName,
      browser: browserName,
    };

    try {
      const { error } = await supabase.rpc("insert_user_error_log", {
        p_context: context,
        p_device_id: deviceId,
        p_device_type: isMobile ? "mobile" : "desktop",
        p_error_code: errorCode,
        p_error_type: errorType,
        p_message: message,
        p_metadata: metadataWithDeviceInfo,
        p_severity: severity,
      });

      if (error) console.error("Supabase error logging:", error);
    } catch (err) {
      console.error("Error tracking error log:", err);
    }
  },
}));
