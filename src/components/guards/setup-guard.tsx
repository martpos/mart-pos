"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUserBusinessStatus } from "@/hooks/pos/use-user-business-status";
import { useTranslation } from "react-i18next";

export function SetupGuard({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation("app-setup");
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";

  const { has_business, has_employee, isLoaded, _hasHydrated, fetchStatus } =
    useUserBusinessStatus();

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (!_hasHydrated || !isLoaded) return;
    if (has_business && has_employee) {
      router.replace(`/${lang}/store/dashboard`);
    }
  }, [_hasHydrated, isLoaded, has_business, has_employee, router, lang]);

  if (!_hasHydrated || !isLoaded || (has_business && has_employee)) {
    return (
      <div className="min-h-[100vh] flex items-center justify-center text-sm text-muted-foreground">
        {t("guard.loading")}
      </div>
    );
  }

  return <>{children}</>;
}
