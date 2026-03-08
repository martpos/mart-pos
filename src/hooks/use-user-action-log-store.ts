"use client";

import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { getOrCreateDeviceId } from "@/lib/device/device-id";

type UserAction =
  | "add_product"
  | "add_stock"
  | "create_sale"
  | "open_pos"
  | "close_pos";

interface UserActionLogStore {
  trackUserAction: (
    action: UserAction,
    metadata?: Record<string, any>
  ) => Promise<void>;
}

export const useUserActionLogStore = create<UserActionLogStore>(() => ({
  trackUserAction: async (action, metadata = {}) => {
    if (process.env.NODE_ENV === "development") return;

    const supabase = createClient();

    try {
      const deviceId = getOrCreateDeviceId();
      const isMobile = /Mobi|Android/i.test(navigator.userAgent);

      await supabase.rpc("insert_user_action_log", {
        p_action: action,
        p_device_id: deviceId,
        p_device_type: isMobile ? "mobile" : "desktop",
        p_metadata: metadata,
      });
    } catch (error) {
      console.error("Error tracking user action:", error);
    }
  },
}));
