"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useFocusMode } from "@/providers/focus-mode-provider";

export function useSellFocusMode({
  canToggle,
}: {
  canToggle: boolean;
}) {
  const focusMode = useFocusMode();
  const [isTogglingFocusMode, startFocusModeTransition] = useTransition();

  const toggleFocusMode = () => {
    if (!canToggle) return;

    startFocusModeTransition(async () => {
      try {
        const enabled = await focusMode.toggleEnabled();
        toast.success(
          enabled ? "Modo inmersivo activado" : "Modo inmersivo desactivado",
        );
      } catch {
        toast.error("No se pudo actualizar el modo inmersivo");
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
