"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import i18nConfig from "@/i18n-config";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export function LanguageChanger() {
  const { i18n, t } = useTranslation("settings");
  const currentLocale = i18n.language;
  const router = useRouter();
  const currentPathname = usePathname();

  const handleChange = (e: string) => {
    try {
      const newLocale = e;

      const days = 30;
      const date = new Date();
      date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
      document.cookie = `NEXT_LOCALE=${newLocale};expires=${date.toUTCString()};path=/`;

      if (
        currentLocale === i18nConfig.defaultLocale &&
        !i18nConfig.prefixDefault
      ) {
        router.replace("/" + newLocale + currentPathname);
      } else {
        router.replace(
          currentPathname.replace(`/${currentLocale}`, `/${newLocale}`)
        );
      }
    } catch (err) {
      console.error(err);
      toast.error(t("language.messages.error"));
    }
  };

  return (
    <Select onValueChange={handleChange} value={currentLocale}>
      <SelectTrigger className="w-[180px]">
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
