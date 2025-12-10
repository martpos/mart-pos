import { ThemeProvider } from "@/components/theme-provider";
import { TranslationsProvider } from "@/components/translation-provider";
import initTranslations from "@/i18n";
import i18nConfig from "@/i18n-config";
import { getSiteConfig } from "@/lib/get-site-config";
import { absoluteUrl, cn, constructMetadata } from "@/lib/utils";
import { GeistSans } from "geist/font/sans";
import { dir } from "i18next";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { StrictMode } from "react";
import { Toaster } from "sonner";
import { TourProvider } from "@/components/tour";
import "../globals.css";

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang.startsWith("es");
  const isEsCO = lang === "es-CO";

  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = `${baseUrl}/${lang}`;

  const metadata = constructMetadata({
    title: t("landing.title"),
    description: t("landing.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("landing.title")}`, lang),
    lang,
  });

  return {
    ...metadata,
    alternates: {
      canonical: `${baseUrl}/${lang}`,
      languages: {
        en: `${baseUrl}/en`,
        es: `${baseUrl}/es`,
        "es-CO": `${baseUrl}/es-CO`,
      },
    },

    icons: "/favicon.ico",
    openGraph: {
      title: t("landing.ogTitle"),
      description: t("landing.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(`/${lang}/og?title=${t("landing.ogTitle")}`, lang),
          width: 1200,
          height: 630,
          alt: "Mart POS - Dashboard view",
        },
      ],
      locale: isEsCO ? "es_CO" : isEs ? "es_ES" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("landing.twitterTitle"),
      description: t("landing.twitterDescription"),
      images: [
        absoluteUrl(`/${lang}/og?title=${t("landing.twitterTitle")}`, lang),
      ],
    },
  };
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export function generateStaticParams() {
  return i18nConfig.locales.map((lang) => ({
    lang,
  }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{
    lang: string;
  }>;
}>) {
  const allParams = await params;
  const lang = i18nConfig.locales.includes(allParams.lang)
    ? allParams.lang
    : i18nConfig.defaultLocale;

  const namespaces = [
    "landing",
    "settings",
    "invoice-search",
    "metadata",
    "subscription-status",
    "billing-plans",
    "billing-overview",
    "plan-modal",
    "store",
    "store-products",
    "invoice",
    "thermal-ticket",
    "sidebar",
    "login",
    "signup",
    "password_reset",
    "update_password",
    "store-employees",
    "store-cash-registers",
    "store-history-sales",
    "store-stock-history",
    "store-settings",
    "mp-core-page",
    "checkout",
    "get-started",
  ];
  const { resources } = await initTranslations(lang, namespaces);
  const urlBase = "https://martpos.app";

  if (!i18nConfig.locales.includes(lang)) {
    notFound();
  }

  return (
    <html lang={lang} suppressHydrationWarning dir={dir(lang)}>
      <head>
        <link rel="alternate" hrefLang="en" href={`${urlBase}/en`} />
        <link rel="alternate" hrefLang="es" href={`${urlBase}/es`} />
        <link rel="alternate" hrefLang="es-CO" href={`${urlBase}/es-CO`} />
        <link rel="alternate" hrefLang="x-default" href={`${urlBase}/en`} />

        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.ico" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
      </head>
      <body
        className={cn(
          GeistSans.className,
          "min-h-screen antialiased w-full mx-auto scroll-smooth"
        )}
      >
        <TranslationsProvider
          namespaces={namespaces}
          locale={lang}
          resources={resources}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={true}
          >
            <StrictMode>
              <NuqsAdapter>
                <TourProvider>{children}</TourProvider>
              </NuqsAdapter>
            </StrictMode>
            <Toaster richColors position="top-right" />
          </ThemeProvider>
        </TranslationsProvider>
      </body>
    </html>
  );
}
