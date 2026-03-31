"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useCurrentLocale } from "next-i18n-router/client";
import { usePathname, useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import i18nConfig from "@/i18n-config";
import { syncMposCoreBridgePreferences } from "@/lib/mpos-core/preferences";
import { IconAdjustmentsHorizontal, IconLanguage } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

const LOCALE_TO_COUNTRY: Record<string, string> = {
  es: "es",
  "es-CO": "co",
  en: "us",
  pt: "br",
  fr: "fr",
};

type ThemeMode = "light" | "dark";

export function QuickSettingsSwitcher() {
  const { t } = useTranslation("app-general-settings");
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useCurrentLocale(i18nConfig) ?? "es";
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const localeOptions = i18nConfig.locales.map((locale) => ({
    value: locale,
    country:
      LOCALE_TO_COUNTRY[locale] ??
      locale.split("-").at(-1)?.toLowerCase() ??
      "us",
    label: t(`language.options.${locale}`),
  }));

  const handleLocaleChange = (nextLocale: string) => {
    const days = 30;
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `NEXT_LOCALE=${nextLocale};expires=${date.toUTCString()};path=/`;

    const localePattern = new RegExp(`^/(${i18nConfig.locales.join("|")})(?=/|$)`);
    const nextPath = localePattern.test(pathname)
      ? pathname.replace(localePattern, `/${nextLocale}`)
      : `/${nextLocale}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;

    void syncMposCoreBridgePreferences({
      locale: nextLocale,
      theme:
        theme === "light" || theme === "dark" ? theme : "light",
    }).catch(() => {});

    router.replace(nextPath);
  };

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    void syncMposCoreBridgePreferences({
      locale: currentLocale,
      theme: nextTheme,
    }).catch(() => {});
  };

  const resolvedTheme: ThemeMode =
    theme === "dark" ? "dark" : "light";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          disabled={!mounted}
          aria-label={t("page.title")}
          title={t("page.title")}
        >
          <IconAdjustmentsHorizontal className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 space-y-4">
        <div className="space-y-1">
          <div className="text-sm font-medium">{t("page.title")}</div>
          <p className="text-sm text-muted-foreground">
            {t("page.description")}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <IconLanguage className="size-4 shrink-0 text-muted-foreground" />
            <span>{t("language.title")}</span>
          </div>
          <Select value={currentLocale} onValueChange={handleLocaleChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("language.placeholder")} />
            </SelectTrigger>
            <SelectContent>
              {localeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-3">
                    <span
                      className={cn("fi rounded-xs shrink-0", `fi-${option.country}`)}
                      aria-hidden="true"
                    />
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium">{t("appearance.title")}</div>
          <Select value={resolvedTheme} onValueChange={(value) => handleThemeChange(value as ThemeMode)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("appearance.title")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">{t("theme.light")}</SelectItem>
              <SelectItem value="dark">{t("theme.dark")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PopoverContent>
    </Popover>
  );
}
