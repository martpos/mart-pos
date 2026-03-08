"use client";

import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { getOrCreateDeviceId } from "@/lib/device/device-id";

interface NetworkLogStore {
  trackNetworkEvent: (context: string) => Promise<void>;
}

export const useUserNetworkLogStore = create<NetworkLogStore>(() => ({
  trackNetworkEvent: async (context) => {
    if (process.env.NODE_ENV === "development") return;

    const supabase = createClient();

    try {
      const deviceId = getOrCreateDeviceId();
      const isMobile = /Mobi|Android/i.test(navigator.userAgent);

      const connection =
        (navigator as any).connection ||
        (navigator as any).mozConnection ||
        (navigator as any).webkitConnection;

      await supabase.rpc("insert_user_network_log", {
        p_device_id: deviceId,
        p_connection_type: connection?.type ?? "unknown",
        p_effective_type: connection?.effectiveType ?? null,
        p_downlink: connection?.downlink ?? null,
        p_rtt: connection?.rtt ?? null,
        p_context: context,
        p_device_type: isMobile ? "mobile" : "desktop",
      });
    } catch (error) {
      console.error("Error tracking network log:", error);
    }
  },
}));
