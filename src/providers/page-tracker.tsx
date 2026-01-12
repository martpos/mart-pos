"use client";

import { createClient } from "@/lib/supabase/client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { v4 as uuid } from "uuid";

export default function PageTracker() {
  const pathname = usePathname();
  const supabaseRef = useRef(createClient());
  const deviceIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      return;
    }

    const deviceIdKey = "martpos_device_id";

    let deviceId = localStorage.getItem(deviceIdKey);
    if (!deviceId) {
      deviceId = uuid();
      localStorage.setItem(deviceIdKey, deviceId);
    }

    deviceIdRef.current = deviceId;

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
        console.error("Page view log error:", error);
      }
    };

    trackPageView();
  }, [pathname]);

  return null;
}
