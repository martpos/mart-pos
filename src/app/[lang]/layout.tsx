/* eslint-disable @next/next/no-img-element */
import { GridPattern } from "@/components/magicui/grid-pattern";
import { TailwindIndicator } from "@/components/tailwind-indicator";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { TranslationsProvider } from "@/components/translation-provider";
import initTranslations from "@/i18n";
import i18nConfig from "@/i18n-config";
import { cn, constructMetadata } from "@/lib/utils";
import { dir } from "i18next";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { StrictMode } from "react";
import { Toaster } from "sonner";
import "../globals.css";

import { getSiteConfig } from "@/lib/get-site-config";
import { absoluteUrl } from "@/lib/utils";

type Props = {
  params: { lang: "en" | "es" };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = isEs ? `${baseUrl}/es` : `${baseUrl}/en`;

 export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = isEs ? `${baseUrl}/es` : `${baseUrl}/en`;

  const metadata = constructMetadata({
    title: t("landing.title"),
    description: t("landing.description"),
    image: absoluteUrl(`/${lang}/og`, lang),
    lang,
  });

  return {
    ...metadata,
    alternates: {
      canonical: fullUrl,
      languages: {
        en: `${baseUrl}/es`,
        es: `${baseUrl}/es`,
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
          url: absoluteUrl(`/${lang}/og`, lang),
          width: 1200,
          height: 630,
          alt: "Mart POS - Dashboard view",
        },
      ],
      locale: isEs ? "es_ES" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("landing.twitterTitle"),
      description: t("landing.twitterDescription"),
      images: [absoluteUrl(`/${lang}/og`, lang)],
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
    lang: string | undefined;
  }>;
}>) {
  const allParams = await params;
  const lang = allParams.lang ?? "es";
  const namespaces = ["landing"];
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
        <link rel="alternate" hrefLang="x-default" href={`${urlBase}/en`} />
        <link rel="preconnect" href="https://rsms.me/" />
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
        <Script id="fb-pixel" strategy="afterInteractive">
          {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '621085610520018');
              fbq('track', 'PageView');
            `}
        </Script>
      </head>
      <body
        className={cn(
          "min-h-screen bg-background antialiased w-full mx-auto scroll-smooth"
        )}
      >
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt="facebook pixel no script image"
            src="https://www.facebook.com/tr?id=621085610520018&amp;ev=PageView&amp;noscript=1"
          />
        </noscript>
        <TranslationsProvider
          namespaces={namespaces}
          locale={lang}
          resources={resources}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
          >
            <div className="absolute flex size-full items-center justify-center overflow-hidden">
              <GridPattern
                width={20}
                height={20}
                x={-1}
                y={-1}
                className={cn(
                  "[mask-image:linear-gradient(to_bottom_right,white,transparent,transparent)] "
                )}
              />
            </div>
            <StrictMode>{children}</StrictMode>
            <ThemeToggle />
            <TailwindIndicator />
            <Toaster richColors />
          </ThemeProvider>
        </TranslationsProvider>
      </body>
    </html>
  );
}
