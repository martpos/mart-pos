"use client";

import { useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { getRoleRouteAccess } from "@/lib/pos/pos-role-access";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useStore } from "@/hooks/pos/use-stores";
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
  const storeEmployeeRole = useStore((state) => state.activeStore?.employee_role);
  const focusMode = useFocusMode();
  const employee = session.currentEmployee ?? currentEmployee;
  const lastRedirectPathRef = useRef<string | null>(null);
  const sellPath = `/${lang}/sell`;
  const employeePath = `/${lang}/employee`;
  const isSellRoute = pathname === sellPath || pathname.startsWith(`${sellPath}/`);
  const isEmployeeRoute =
    pathname === employeePath || pathname.startsWith(`${employeePath}/`);
  const isStoreCashier = storeEmployeeRole === "cashier";
  const shouldEnforceCashierFocus = employee?.role === "cashier" && !isStoreCashier;
  const isWaitingFocusHydration =
    shouldEnforceCashierFocus && !focusMode.isHydrated;
  const isCashierFocusLocked =
    shouldEnforceCashierFocus && focusMode.isHydrated && focusMode.enabled;
  const shouldBlockRender =
    isWaitingFocusHydration ||
    (isCashierFocusLocked && !isSellRoute) ||
    (isStoreCashier && !isEmployeeRoute);

  useEffect(() => {
    if (isWaitingFocusHydration) return;
    if (!employee) return;
    const currentPath = pathname;
    const redirectTo = (target: string) => {
      if (lastRedirectPathRef.current === currentPath) return;
      lastRedirectPathRef.current = currentPath;
      router.replace(target);
    };

    if (isStoreCashier) {
      if (!isEmployeeRoute) {
        redirectTo(employeePath);
      } else {
        lastRedirectPathRef.current = null;
      }
      return;
    }

    if (employee.role === "cashier" && focusMode.enabled) {
      if (!isSellRoute) {
        redirectTo(sellPath);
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
        redirectTo(sellPath);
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
    isStoreCashier,
    isEmployeeRoute,
    employeePath,
    focusMode.enabled,
    isWaitingFocusHydration,
    isSellRoute,
    sellPath,
  ]);

  if (shouldBlockRender) return null;

  return <>{children}</>;
}
