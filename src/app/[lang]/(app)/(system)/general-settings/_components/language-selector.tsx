"use client";

import i18nConfig from "@/i18n-config";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useCurrentLocale } from "next-i18n-router/client";
import { useTheme } from "next-themes";
import { syncMposCoreBridgePreferences } from "@/lib/mpos-core/preferences";
import { cn } from "@/lib/utils";
import { useStore, editStoreAction } from "@features/stores";
import { usePOSSession } from "@features/pos";

const LOCALE_TO_COUNTRY: Record<string, string> = {
  es: "es",
  "es-CO": "co",
  en: "us",
  pt: "br",
  fr: "fr",
};

export function LanguageSelector() {
  const { t } = useTranslation("app-general-settings");
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useCurrentLocale(i18nConfig);
  const { theme } = useTheme();
  const activeStore = useStore((state) => state.activeStore);
  const { currentEmployee } = usePOSSession();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const localeOptions = i18nConfig.locales.map((locale) => ({
    value: locale,
    country:
      LOCALE_TO_COUNTRY[locale] ??
      locale.split("-").at(-1)?.toLowerCase() ??
      "us",
    label: t(`language.options.${locale}`),
  }));
  const selectedOption =
    localeOptions.find((option) => option.value === currentLocale) ??
    localeOptions[0];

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
      theme: theme === "light" || theme === "dark" ? theme : "system",
    }).catch(() => {});

    if (activeStore?.id && currentEmployee?.id) {
      void editStoreAction({
        storeId: activeStore.id,
        employeeId: currentEmployee.id,
        locale: nextLocale,
        logoUrl: activeStore.logo_url ?? null,
      }).catch(() => {});
    }

    router.replace(nextPath);
  };

  if (!mounted) return <div className="h-9 w-28 animate-pulse rounded-md bg-muted" />;

  return (
    <Select onValueChange={handleLocaleChange} value={currentLocale}>
      <SelectTrigger className="w-fit">
        <div className="flex items-center gap-2">
          <span
            className={cn("fi rounded-xs shrink-0", `fi-${selectedOption.country}`)}
            aria-hidden="true"
          />
          <span>{selectedOption.label}</span>
        </div>
      </SelectTrigger>
      <SelectContent>
        {localeOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <div className="flex items-center gap-2">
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
  );
}
