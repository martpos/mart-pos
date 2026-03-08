import Link from "next/link";
import Image from "next/image";

import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import {
  absoluteUrl,
  cn,
  constructMetadata,
  getOpenGraphLocale,
} from "@/lib/utils";
import { Metadata } from "next";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import initTranslations from "@/i18n";

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);
  const baseUrl = siteConfig.url;
  const fullUrl = `${baseUrl}/${lang}`;

  const metadata = constructMetadata({
    title: t("pricing.title"),
    description: t("pricing.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("pricing.title")}`, lang),
    lang,
  });

  return {
    ...metadata,
    icons: "/favicon.ico",
    openGraph: {
      title: t("pricing.ogTitle"),
      description: t("pricing.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(`/${lang}/og?title=${t("pricing.ogTitle")}`, lang),
          width: 1200,
          height: 630,
          alt: "Mart POS - Dashboard view",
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
        absoluteUrl(`/${lang}/og?title=${t("pricing.twitterTitle")}`, lang),
      ],
    },
  };
}

export default async function PricingPage({ params }: Props) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["pricing"]);

  return (
    <>
      <section
        id="pricing-hero"
        className="
          relative flex w-full flex-col items-center justify-center
          px-6 sm:px-10 md:px-20
          py-24 sm:py-28 md:py-32
        "
      >
        <div className="max-w-3xl text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            {t("hero.title")}
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-7">
            {t("hero.description")}
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href="/pricing/monthly"
              className={cn(buttonVariants({ variant: "default" }))}
            >
              {t("actions.monthly")}
            </Link>

            <Link
              href="/pricing/yearly"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              {t("actions.yearly")}
            </Link>

            <Link
              href="/pricing/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              {t("actions.compare")}
            </Link>
          </div>
        </div>
      </section>

      <section className="relative bg-muted/30 py-24">
        <div className="container mx-auto px-6 max-w-6xl grid gap-12 md:grid-cols-2 items-center">
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold">{t("features.title")}</h2>

            <p className="text-muted-foreground leading-7">
              {t("features.description")}
            </p>
          </div>

          <div className="relative rounded-xl overflow-hidden border bg-background shadow-sm">
            <Image
              src="/pos/dark/pos.png"
              alt="Mart POS dashboard"
              width={1200}
              height={600}
              className="w-full h-auto"
              priority
            />
          </div>
        </div>
      </section>

      <Section
        subtitle={t("billing.title")}
        description={t("billing.description")}
      >
        <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          <div className="rounded-xl border p-6 bg-background">
            <h3 className="text-lg font-semibold">
              {t("billing.monthly.title")}
            </h3>

            <p className="mt-3 text-muted-foreground">
              {t("billing.monthly.description")}
            </p>

            <Link
              href="/pricing/monthly"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 inline-flex"
              )}
            >
              {t("billing.monthly.action")}
            </Link>
          </div>

          <div className="rounded-xl border p-6 bg-background">
            <h3 className="text-lg font-semibold">
              {t("billing.yearly.title")}
            </h3>

            <p className="mt-3 text-muted-foreground">
              {t("billing.yearly.description")}
            </p>

            <Link
              href="/pricing/yearly"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 inline-flex"
              )}
            >
              {t("billing.yearly.action")}
            </Link>
          </div>
        </div>
      </Section>

      <Section subtitle={t("cta.title")} description={t("cta.description")}>
        <div className="flex justify-center">
          <Link
            href="/pricing/compare"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            {t("cta.action")}
          </Link>
        </div>
      </Section>
    </>
  );
}
