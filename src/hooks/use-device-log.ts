"use client";
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { getOrCreateDeviceId } from "@/lib/device/device-id";

interface DeviceLogStore {
  trackDeviceLog: (eventType: "signup" | "login" | "logout") => void;
}

export const useDeviceLogStore = create<DeviceLogStore>(() => ({
  trackDeviceLog: async (eventType) => {
    if (process.env.NODE_ENV === "development") {
      return;
    }

    const supabase = createClient();

    try {
      const isMobile = /Mobi|Android/i.test(navigator.userAgent);
      const deviceId = getOrCreateDeviceId();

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

      const { error, data } = await supabase.rpc("insert_user_device_log", {
        p_device_id: deviceId,
        p_event_type: eventType,
        p_device_type: isMobile ? "mobile" : "desktop",
        p_os: osName,
        p_browser: browserName,
      });

      console.log(error, data);
    } catch (error) {
      console.error("Error tracking device log:", error);
    }
  },
}));
