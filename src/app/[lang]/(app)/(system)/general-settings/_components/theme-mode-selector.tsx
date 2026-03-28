"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useCurrentLocale } from "next-i18n-router/client";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import i18nConfig from "@/i18n-config";
import { syncMposCoreBridgePreferences } from "@/lib/mpos-core/preferences";

type ThemeMode = "light" | "dark";

function POSPreview({ mode }: { mode: ThemeMode }) {
  if (mode === "dark") {
    return (
      <svg viewBox="0 0 220 120" className="h-20 w-full rounded-md border">
        <rect x="0" y="0" width="220" height="120" fill="#09090b" />
        <rect x="0" y="0" width="58" height="120" fill="#18181b" />
        <rect x="66" y="10" width="144" height="14" rx="4" fill="#27272a" />
        <rect x="66" y="30" width="96" height="10" rx="3" fill="#3f3f46" />
        <rect x="66" y="46" width="44" height="30" rx="4" fill="#27272a" />
        <rect x="116" y="46" width="44" height="30" rx="4" fill="#27272a" />
        <rect x="166" y="46" width="44" height="30" rx="4" fill="#27272a" />
        <rect x="66" y="82" width="44" height="30" rx="4" fill="#27272a" />
        <rect x="116" y="82" width="44" height="30" rx="4" fill="#27272a" />
        <rect x="166" y="82" width="44" height="30" rx="4" fill="#27272a" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 120" className="h-20 w-full rounded-md border">
      <rect x="0" y="0" width="220" height="120" fill="#fafafa" />
      <rect x="0" y="0" width="58" height="120" fill="#e4e4e7" />
      <rect x="66" y="10" width="144" height="14" rx="4" fill="#d4d4d8" />
      <rect x="66" y="30" width="96" height="10" rx="3" fill="#e4e4e7" />
      <rect x="66" y="46" width="44" height="30" rx="4" fill="#e4e4e7" />
      <rect x="116" y="46" width="44" height="30" rx="4" fill="#e4e4e7" />
      <rect x="166" y="46" width="44" height="30" rx="4" fill="#e4e4e7" />
      <rect x="66" y="82" width="44" height="30" rx="4" fill="#e4e4e7" />
      <rect x="116" y="82" width="44" height="30" rx="4" fill="#e4e4e7" />
      <rect x="166" y="82" width="44" height="30" rx="4" fill="#e4e4e7" />
    </svg>
  );
}

export function ThemeModeSelector() {
  const { t } = useTranslation("app-general-settings");
  const { theme, setTheme } = useTheme();
  const currentLocale = useCurrentLocale(i18nConfig) ?? "es";
  const [mounted, setMounted] = useState(false);
  const options: Array<{ value: ThemeMode; label: string }> = [
    { value: "light", label: t("theme.light") },
    { value: "dark", label: t("theme.dark") },
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex w-fit flex-wrap gap-3">
      {options.map((option) => {
        const isActive = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              setTheme(option.value);
              void syncMposCoreBridgePreferences({
                locale: currentLocale,
                theme: option.value,
              }).catch(() => {});
            }}
            className={cn(
              "rounded-lg border p-2 text-left transition-colors cursor-pointer",
              isActive ? "border-primary bg-primary/5" : "hover:bg-muted/50",
            )}
          >
            <POSPreview mode={option.value} />
            <div className="mt-2 text-sm font-medium">{option.label}</div>
          </button>
        );
      })}
    </div>
  );
}
