"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useFocusMode } from "@/providers/focus-mode-provider";
import { useTranslation } from "react-i18next";

export function useSellFocusMode({
  canToggle,
}: {
  canToggle: boolean;
}) {
  const { t } = useTranslation("app-sell");
  const focusMode = useFocusMode();
  const [isTogglingFocusMode, startFocusModeTransition] = useTransition();

  const toggleFocusMode = () => {
    if (!canToggle) return;

    startFocusModeTransition(async () => {
      try {
        const enabled = await focusMode.toggleEnabled();
        toast.success(
          enabled
            ? t("focusMode.enabledSuccess")
            : t("focusMode.disabledSuccess"),
        );
      } catch {
        toast.error(t("focusMode.error"));
      }
    });
  };

  return {
    enabled: focusMode.enabled,
    isHydrated: focusMode.isHydrated,
    isTogglingFocusMode,
    toggleFocusMode,
  };
}
