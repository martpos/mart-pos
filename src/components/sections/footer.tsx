"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";

import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import i18nConfig from "@/i18n-config";
import { cn } from "@/lib/utils";

const LOCALE_TO_COUNTRY: Record<string, string> = {
  en: "us",
  es: "es",
  "es-CO": "co",
  pt: "br",
  fr: "fr",
};

const LOCALE_LABELS: Record<string, string> = {
  en: "localeNames.en",
  es: "localeNames.es",
  "es-CO": "localeNames.esCO",
  pt: "localeNames.pt",
  fr: "localeNames.fr",
};

const LOCALE_LABEL_FALLBACKS: Record<string, string> = {
  en: "English",
  es: "Español",
  "es-CO": "Español (Colombia)",
  pt: "Português",
  fr: "Français",
};

function getNavLinks(lang: string, t: (key: string) => string) {
  return [
    {
      href: `/${lang}/login?next=${encodeURIComponent(`/${lang}/store/dashboard`)}`,
      label: t("links.pos"),
    },
    { href: `/${lang}/features`, label: t("links.features") },
    { href: `/${lang}/blog`, label: t("links.blog") },
    { href: `/${lang}/faqs`, label: t("links.faq") },
    { href: `/${lang}/pricing`, label: t("links.pricing") },
    { href: `/${lang}/terms`, label: t("links.terms") },
    { href: `/${lang}/privacy`, label: t("links.privacy") },
  ];
}

function FooterLanguageSelect({ lang }: { lang: string }) {
  const { t } = useTranslation("landing", { keyPrefix: "footer" });
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const localeOptions = i18nConfig.locales.map((locale) => ({
    value: locale,
    country:
      LOCALE_TO_COUNTRY[locale] ??
      locale.split("-").at(-1)?.toLowerCase() ??
      "us",
    label: t(LOCALE_LABELS[locale] ?? "", {
      defaultValue: LOCALE_LABEL_FALLBACKS[locale] ?? locale,
    }),
  }));

  const selectedCountry =
    localeOptions.find((option) => option.value === lang)?.country ?? "us";
  const selectedLabel =
    localeOptions.find((option) => option.value === lang)?.label ?? lang;

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (nextLocale: string) => {
    const days = 30;
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `NEXT_LOCALE=${nextLocale};expires=${date.toUTCString()};path=/`;

    const localePattern = new RegExp(
      `^/(${i18nConfig.locales.join("|")})(?=/|$)`,
      "i",
    );
    const nextPath = localePattern.test(pathname)
      ? pathname.replace(localePattern, `/${nextLocale}`)
      : `/${nextLocale}${pathname}`;

    router.replace(nextPath);
  };

  if (!mounted) {
    return (
      <div
        aria-label={t("language.ariaLabel")}
        className="flex w-full min-w-0 items-center gap-2 rounded-md px-3 py-2 text-sm sm:w-auto sm:min-w-37"
      >
        <span
          className={cn("fi rounded-xs shrink-0", `fi-${selectedCountry}`)}
          aria-hidden="true"
        />
        <span className="truncate">{selectedLabel}</span>
      </div>
    );
  }

  return (
    <Select onValueChange={handleChange} value={lang}>
      <SelectTrigger
        aria-label={t("language.ariaLabel")}
        className="w-full min-w-0 cursor-pointer gap-2 border-none bg-none bg-transparent! focus-visible:ring-0 ring-0 sm:w-auto sm:min-w-37"
      >
        <span
          className={cn("fi rounded-xs shrink-0", `fi-${selectedCountry}`)}
          aria-hidden="true"
        />
        <span className="truncate">{selectedLabel}</span>
      </SelectTrigger>
      <SelectContent align="end">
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

function FooterThemeToggle() {
  const { t } = useTranslation("landing", { keyPrefix: "footer" });
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const themeOptions = [
    { value: "light", label: t("theme.light"), icon: Sun },
    { value: "dark", label: t("theme.dark"), icon: Moon },
    { value: "system", label: t("theme.system"), icon: Monitor },
  ] as const;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="inline-flex items-center rounded-xl border p-1">
        {themeOptions.map((option) => {
          const Icon = option.icon;

          return (
            <Button
              key={option.value}
              aria-label={option.label}
              className="cursor-pointer rounded-xl"
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <Icon />
            </Button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center rounded-xl border border-background/15 p-1">
      {themeOptions.map((option) => {
        const Icon = option.icon;
        const isActive = (theme ?? "system") === option.value;

        return (
          <Button
            key={option.value}
            aria-label={option.label}
            className="cursor-pointer rounded-xl"
            onClick={() => setTheme(option.value)}
            size="icon-sm"
            type="button"
            variant={isActive ? "secondary" : "ghost"}
          >
            <Icon />
          </Button>
        );
      })}
    </div>
  );
}

export default function Footer({ lang }: { lang: string }) {
  const { t } = useTranslation("landing", { keyPrefix: "footer" });
  const navLinks = useMemo(() => getNavLinks(lang, t), [lang, t]);

  return (
    <footer className="mx-auto max-w-305 px-4 md:px-6">
      <div className="flex flex-col gap-6 py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
            <Logo className="h-4.5" />
            <div className="w-auto sm:hidden">
              <FooterLanguageSelect lang={lang} />
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="hidden sm:block">
              <FooterLanguageSelect lang={lang} />
            </div>
            <FooterThemeToggle />
          </div>
        </div>

        <nav>
          <ul className="flex flex-col gap-3 text-sm font-medium text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-4 md:gap-6">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link className="hover:text-foreground" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-2 border-t border-border/50 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} Mart POS</p>

        <p className="inline-flex flex-wrap items-center gap-1">
          <span>{t("builtFor.prefix")}</span>
          <span className="text-foreground/80">{t("builtFor.highlight")}</span>
        </p>
      </div>
    </footer>
  );
}
