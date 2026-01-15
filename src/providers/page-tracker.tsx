"use client";

import { createClient } from "@/lib/supabase/client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { getOrCreateDeviceId } from "@/lib/device-Id";
import { useRegisterDeviceOnce } from "@/hooks/use-register-device-once";

export default function PageTracker({ userId }: { userId?: string | null }) {
  const pathname = usePathname();
  const supabaseRef = useRef(createClient());

  useRegisterDeviceOnce(userId ?? null);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") return;

    const deviceId = getOrCreateDeviceId();
    const deviceType = /Mobi|Android/i.test(navigator.userAgent)
      ? "mobile"
      : "desktop";

    const trackPageView = async () => {
      const { error } = await supabaseRef.current.rpc("insert_page_view_log", {
        p_device_id: deviceId,
        p_device_type: deviceType,
        p_pathname: pathname,
        p_referrer: document.referrer || null,
      });

      if (error) {
        console.error("[PageTracker]", error);
      }
    };

    trackPageView();
  }, [pathname]);

  return null;
}
