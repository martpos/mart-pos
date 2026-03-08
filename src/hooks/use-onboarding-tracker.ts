"use client";

import { createClient } from "@/lib/supabase/client";
import { create } from "zustand";
import { getOrCreateDeviceId } from "@/lib/device/device-id";

type OnboardingStatus = "started" | "completed";

interface OnboardingTrackerState {
  loading: boolean;
  error: string | null;
  trackStep: (step: string, status: OnboardingStatus) => Promise<void>;
}

const getDeviceType = () => {
  if (typeof window === "undefined") return "desktop";
  return /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop";
};

export const useOnboardingTracker = create<OnboardingTrackerState>((set) => ({
  loading: false,
  error: null,

  trackStep: async (step, status) => {
    if (process.env.NODE_ENV === "development") return;

    const supabase = createClient();

    try {
      set({ loading: true, error: null });

      const deviceId = getOrCreateDeviceId();
      const deviceType = getDeviceType();

      const { error } = await supabase.rpc("insert_user_onboarding_log", {
        p_step: step,
        p_status: status,
        p_device_id: deviceId,
        p_device_type: deviceType,
      });

      if (error) throw error;
    } catch (err: any) {
      console.error("[Onboarding Tracker]", err);
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },
}));
