"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { usePOSSession } from "@features/pos";
import { getRolePanelRoute } from "@features/pos";

export default function StorePage() {
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";
  const { currentEmployee, hasHydrated } = usePOSSession();

  useEffect(() => {
    if (!hasHydrated) return;
    const panelPath = getRolePanelRoute(currentEmployee?.role);
    router.replace(`/${lang}${panelPath}`);
  }, [currentEmployee?.role, hasHydrated, lang, router]);

  return null;
}
