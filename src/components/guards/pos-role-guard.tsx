"use client";

import { useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { getRoleRouteAccess } from "@/lib/pos-role-access";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { useFocusMode } from "@/providers/focus-mode-provider";

export function POSRoleGuard({
  children,
  currentEmployee,
}: {
  children: React.ReactNode;
  currentEmployee?: { role?: string } | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";

  const session = usePOSSession();
  const focusMode = useFocusMode();
  const employee = session.currentEmployee ?? currentEmployee;
  const lastRedirectPathRef = useRef<string | null>(null);
  const sellPath = `/${lang}/sell`;
  const isSellRoute = pathname === sellPath || pathname.startsWith(`${sellPath}/`);
  const isWaitingFocusHydration =
    employee?.role === "cashier" && !focusMode.isHydrated;
  const isCashierFocusLocked =
    employee?.role === "cashier" && focusMode.isHydrated && focusMode.enabled;
  const shouldBlockRender =
    isWaitingFocusHydration || (isCashierFocusLocked && !isSellRoute);

  useEffect(() => {
    if (isWaitingFocusHydration) return;
    if (!employee) return;
    const currentPath = pathname;
    const redirectToSell = () => {
      if (lastRedirectPathRef.current === currentPath) return;
      lastRedirectPathRef.current = currentPath;
      router.replace(sellPath);
    };

    if (employee.role === "cashier" && focusMode.enabled) {
      if (!isSellRoute) {
        redirectToSell();
      } else {
        lastRedirectPathRef.current = null;
      }
      return;
    }

    if (employee.role !== "owner") {
      const roleAccess = getRoleRouteAccess(employee.role);
      const allowedTopLevelExact = new Set(
        roleAccess.topLevel.map((path) => `/${lang}${path}`),
      );
      const allowedStorePrefixes = roleAccess.storePaths.map(
        (path) => `/${lang}${path}`,
      );
      const isAllowedTopLevel = allowedTopLevelExact.has(currentPath);
      const isAllowedStorePath = allowedStorePrefixes.some(
        (path) => currentPath === path || currentPath.startsWith(`${path}/`),
      );
      const isAllowed = isAllowedTopLevel || isAllowedStorePath;
      if (!isAllowed) {
        redirectToSell();
      } else {
        lastRedirectPathRef.current = null;
      }
      return;
    }

    lastRedirectPathRef.current = null;
  }, [
    employee,
    pathname,
    router,
    lang,
    focusMode.enabled,
    isWaitingFocusHydration,
    isSellRoute,
    sellPath,
  ]);

  if (shouldBlockRender) return null;

  return <>{children}</>;
}
