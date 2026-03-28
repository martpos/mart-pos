"use client";

import i18nConfig from "@/i18n-config";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useCurrentLocale } from "next-i18n-router/client";
import { useTheme } from "next-themes";
import { syncMposCoreBridgePreferences } from "@/lib/mpos-core/preferences";

export function LanguageSelector() {
  const { t } = useTranslation("app-general-settings");
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useCurrentLocale(i18nConfig);
  const { theme } = useTheme();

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

    router.replace(nextPath);
  };

  return (
    <Select onValueChange={handleLocaleChange} value={currentLocale}>
      <SelectTrigger className="w-fit">
        <SelectValue placeholder={t("language.placeholder")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="es">{t("language.options.es")}</SelectItem>
        <SelectItem value="es-CO">{t("language.options.es-CO")}</SelectItem>
        <SelectItem value="en">{t("language.options.en")}</SelectItem>
        <SelectItem value="pt">{t("language.options.pt")}</SelectItem>
        <SelectItem value="fr">{t("language.options.fr")}</SelectItem>
      </SelectContent>
    </Select>
  );
}
