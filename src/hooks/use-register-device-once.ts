"use client";

import { createClient } from "@/lib/supabase/client";
import { getOrCreateDeviceId } from "@/lib/device-Id";
import { useEffect } from "react";

function getOS(userAgent: string): string {
  if (/Windows/i.test(userAgent)) return "Windows";
  if (/Mac OS X/i.test(userAgent)) return "MacOS";
  if (/Android/i.test(userAgent)) return "Android";
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "iOS";
  if (/Linux/i.test(userAgent)) return "Linux";
  return "unknown";
}

function getBrowser(userAgent: string): {
  name: string;
  version: string | null;
} {
  const match =
    userAgent.match(
      /(firefox|edg|chrome|safari|opera|opr|trident)\/?\s*(\d+)/i
    ) || [];

  let name = match[1]?.toLowerCase() ?? "unknown";
  const version = match[2] ?? null;

  if (name === "opr") name = "opera";
  if (name === "trident") name = "ie";
  if (name === "edg") name = "edge";

  return { name, version };
}

export function useRegisterDeviceOnce(userId?: string | null) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") return;

    const registeredKey = "martpos_device_registered";
    if (localStorage.getItem(registeredKey)) return;

    const supabase = createClient();

    const registerDevice = async () => {
      const deviceId = getOrCreateDeviceId();
      const ua = navigator.userAgent;

      const isMobile = /Mobi|Android/i.test(ua);
      const deviceType = isMobile ? "mobile" : "desktop";

      const connection =
        (navigator as any).connection ||
        (navigator as any).mozConnection ||
        (navigator as any).webkitConnection;

      const { name: browser, version: browserVersion } = getBrowser(ua);

      await supabase.rpc("insert_or_update_device_details", {
        p_device_id: deviceId,
        p_user_id: userId ?? null,
        p_device_type: deviceType,

        p_os: getOS(ua),
        p_os_version: null,

        p_browser: browser,
        p_browser_version: browserVersion,

        p_screen_width: window.screen.width,
        p_screen_height: window.screen.height,
        p_pixel_ratio: window.devicePixelRatio,

        p_cpu_cores: navigator.hardwareConcurrency ?? null,
        p_memory_gb: (navigator as any).deviceMemory ?? null,

        p_language: navigator.language,
        p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,

        p_dark_mode: window.matchMedia("(prefers-color-scheme: dark)").matches,
        p_touch_support: "ontouchstart" in window,
        p_cookies_enabled: navigator.cookieEnabled,
        p_online: navigator.onLine,

        p_connection_effective: connection?.effectiveType ?? null,
      });

      localStorage.setItem(registeredKey, "true");
    };

    registerDevice().catch((err) => {
      console.error("[Device Register]", err);
    });
  }, [userId]);
}
