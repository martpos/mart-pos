"use client";

import { clearPosEmployeeSessionAction } from "@/actions/employees";
import { clearActiveStoreSessionAction } from "@/actions/store/clear-active-store-session";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function AuthSessionSync() {
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const cleanupStartedRef = useRef(false);

  useEffect(() => {
    const supabase = createClient();

    const redirectToLogin = () => {
      const loginUrl = new URL(`/${lang}/login`, window.location.origin);
      if (pathname) {
        loginUrl.searchParams.set("next", pathname);
      }
      window.location.replace(loginUrl.toString());
    };

    const clearAndRedirect = async () => {
      if (cleanupStartedRef.current) return;
      cleanupStartedRef.current = true;

      await clearClientPOSData();
      queryClient.clear();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);

      redirectToLogin();
    };

    const ensureValidSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        await clearAndRedirect();
      }
    };

    void ensureValidSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || (!session && event === "INITIAL_SESSION")) {
        void clearAndRedirect();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [lang, pathname, queryClient]);

  return null;
}
