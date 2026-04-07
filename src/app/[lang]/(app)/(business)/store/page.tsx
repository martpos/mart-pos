"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getRolePanelRoute, usePOSDeviceMode, usePOSSession } from "@features/pos";

export default function StorePage() {
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";
  const { currentEmployee, hasHydrated } = usePOSSession();
  const { config, hasStoredConfig } = usePOSDeviceMode();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!hasStoredConfig) return;

    if (config.preferredEntryMode === "pos") {
      router.replace(`/${lang}/store/products`);
      return;
    }

    const panelPath = getRolePanelRoute(currentEmployee?.role);
    router.replace(`/${lang}${panelPath}`);
  }, [config.preferredEntryMode, currentEmployee?.role, hasHydrated, hasStoredConfig, lang, router]);

  return null;
}
