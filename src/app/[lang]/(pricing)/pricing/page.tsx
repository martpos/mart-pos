import initTranslations from "@/i18n";
import i18nConfig from "@/i18n-config";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import { absoluteUrl, constructMetadata, getOpenGraphLocale } from "@/lib/utils";
import { headers } from "next/headers";
import type { Metadata } from "next";

import { PublicPricingContent } from "./_components/public-pricing-content";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);
  const baseUrl = siteConfig.url;
  const pagePath = `/${lang}/pricing`;
  const pageUrl = `${baseUrl}${pagePath}`;

  const metadata = constructMetadata({
    title: t("pricing.title"),
    description: t("pricing.description"),
    image: absoluteUrl(
      `/${lang}/og?variant=brand&title=${encodeURIComponent(t("pricing.ogTitle"))}`,
      lang,
    ),
    lang,
  });

  return {
    ...metadata,
    alternates: {
      canonical: pageUrl,
      languages: Object.fromEntries(
        i18nConfig.locales.map((locale) => [locale, `${baseUrl}/${locale}/pricing`]),
      ),
    },
    openGraph: {
      title: t("pricing.ogTitle"),
      description: t("pricing.ogDescription"),
      url: pageUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(
            `/${lang}/og?variant=brand&title=${encodeURIComponent(t("pricing.ogTitle"))}`,
            lang,
          ),
          width: 1200,
          height: 630,
          alt: t("pricing.ogTitle"),
        },
      ],
      locale: getOpenGraphLocale(lang),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("pricing.twitterTitle"),
      description: t("pricing.twitterDescription"),
      images: [
        absoluteUrl(
          `/${lang}/og?variant=brand&title=${encodeURIComponent(t("pricing.twitterTitle"))}`,
          lang,
        ),
      ],
    },
  };
}

export default async function PricingPage({ params }: Props) {
  const { lang } = await params;
  const country = (await headers()).get("x-vercel-ip-country");

  return <PublicPricingContent country={country} lang={lang} />;
}
