"use client";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/common/typography";
import { clearStoreScopedClientData } from "@/lib/auth/clear-store-scoped-client-data";
import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearActiveStoreSessionAction, useStore } from "@features/stores";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Store } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export function SwitchStoreCard({
  activeStoreName,
}: {
  activeStoreName?: string | null;
}) {
  const { t } = useTranslation("app-general-settings");
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const handleSwitchStore = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      await Promise.allSettled([
        clearStoreScopedClientData(),
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);
      queryClient.clear();

      toast.success(t("storeSwitcher.success"));
      router.replace(`/${lang}/select-store`);
      router.refresh();
    } catch {
      toast.error(t("storeSwitcher.error"));
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-lg border border-dashed p-4">
        <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-full">
          <Store className="size-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <Text variant="caption">{t("storeSwitcher.currentStoreLabel")}</Text>
          <Text weight="medium" className="truncate">
            {activeStoreName || t("common.notAvailable")}
          </Text>
        </div>
      </div>

      <Button
        type="button"
        onClick={() => void handleSwitchStore()}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            {t("storeSwitcher.loading")}
          </>
        ) : (
          t("storeSwitcher.action")
        )}
      </Button>
    </div>
  );
}
