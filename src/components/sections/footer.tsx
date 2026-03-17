"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";

import { Logo } from "@/components/logo";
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

function getNavLinks(
  lang: string,
  t: (key: string) => string,
) {
  return [
    {
      href: `/${lang}/login?next=${encodeURIComponent(`/${lang}/store/dashboard`)}`,
      label: t("links.pos"),
    },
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

  return (
    <Select onValueChange={handleChange} value={lang}>
      <SelectTrigger
        aria-label={t("language.ariaLabel")}
        className="w-auto min-w-37 cursor-pointer gap-2 border-none bg-none bg-transparent! focus-visible:ring-0 ring-0"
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
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo className="h-4.5" />
          </div>
          <div className="flex items-center gap-2">
            <FooterLanguageSelect lang={lang} />
            <FooterThemeToggle />
          </div>
        </div>

        <nav>
          <ul className="flex flex-wrap gap-4 text-sm font-medium text-muted-foreground md:gap-6">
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

      <div className="flex items-center justify-between gap-4 border-t border-border/50 py-4 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Mart POS</p>

        <p className="inline-flex items-center gap-1">
          <span>{t("builtFor.prefix")}</span>
          <span className="text-foreground/80">{t("builtFor.highlight")}</span>
        </p>
      </div>
    </footer>
  );
}
