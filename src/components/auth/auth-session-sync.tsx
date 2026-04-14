"use client";

import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearActiveStoreSessionAction } from "@features/stores";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { consumeLogoutRedirectPath } from "@/lib/auth/logout-redirect";
import { createClient } from "@/lib/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const AUTH_USER_STORAGE_KEY = "martpos_auth_user_id";

export function AuthSessionSync() {
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const cleanupStartedRef = useRef(false);
  const switchingUserRef = useRef(false);

  useEffect(() => {
    const supabase = createClient();

    const redirectToLogin = () => {
      const logoutRedirect = consumeLogoutRedirectPath();
      if (logoutRedirect) {
        router.push(logoutRedirect);
        router.refresh();
        return;
      }

      const loginUrl = new URL(`/${lang}/login`, window.location.origin);
      if (pathname) {
        loginUrl.searchParams.set("next", pathname);
      }
      router.replace(`${loginUrl.pathname}${loginUrl.search}`);
      router.refresh();
    };

    const clearAndRedirect = async () => {
      if (cleanupStartedRef.current) return;
      cleanupStartedRef.current = true;

      redirectToLogin();

      void (async () => {
        await clearClientPOSData();
        queryClient.clear();
        await Promise.allSettled([
          clearPosEmployeeSessionAction(),
          clearActiveStoreSessionAction(),
        ]);
      })();
    };

    const syncAuthenticatedUser = async (userId: string) => {
      if (typeof window === "undefined") return;

      const previousUserId = window.localStorage.getItem(AUTH_USER_STORAGE_KEY);
      if (!previousUserId) {
        window.localStorage.setItem(AUTH_USER_STORAGE_KEY, userId);
        return;
      }

      if (previousUserId === userId) return;
      if (switchingUserRef.current) return;

      switchingUserRef.current = true;

      await clearClientPOSData();
      queryClient.clear();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);

      window.localStorage.setItem(AUTH_USER_STORAGE_KEY, userId);
      router.refresh();
    };

    const ensureValidSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        await clearAndRedirect();
        return;
      }

      await syncAuthenticatedUser(session.user.id);
    };

    void ensureValidSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || (!session && event === "INITIAL_SESSION")) {
        void clearAndRedirect();
        return;
      }

      if (session?.user?.id) {
        void syncAuthenticatedUser(session.user.id);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [lang, pathname, queryClient, router]);

  return null;
}
