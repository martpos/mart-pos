"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUserBusinessStatus } from "@/pos/hooks/use-user-business-status";

export function AppGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";

  const {
    has_business,
    has_employee,
    isLoaded,
    _hasHydrated,
    fetchStatus,
  } = useUserBusinessStatus();

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (!_hasHydrated || !isLoaded) return;
    if (!has_business || !has_employee) {
      router.replace(`/${lang}/setup`);
    }
  }, [_hasHydrated, isLoaded, has_business, has_employee, router, lang]);

  return <>{children}</>;
}
