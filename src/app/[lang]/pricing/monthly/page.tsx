import PricingSection from "@/components/sections/pricing";
import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { cn, getOpenGraphLocale } from "@/lib/utils";
import Link from "next/link";
import { absoluteUrl, constructMetadata } from "@/lib/utils";
import { Metadata } from "next";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import initTranslations from "@/i18n";
import { headers } from "next/headers";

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
    title: t("pricing_monthly.title"),
    image: absoluteUrl(`/${lang}/og?title=${t("pricing_monthly.title")}`, lang),
    lang,
  });

  return {
    ...metadata,

    icons: "/favicon.ico",
    openGraph: {
      title: t("pricing_monthly.ogTitle"),
      description: t("pricing_monthly.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(
            `/${lang}/og?title=${t("pricing_monthly.ogTitle")}`,
            lang
          ),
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
      title: t("pricing_monthly.twitterTitle"),
      description: t("pricing_monthly.twitterDescription"),
      images: [
        absoluteUrl(
          `/${lang}/og?title=${t("pricing_monthly.twitterTitle")}`,
          lang
        ),
      ],
    },
  };
}

export default async function MonthlyPage({ params }: Props) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["pricing-monthly"]);
  const country = (await headers()).get("x-vercel-ip-country");

  const contextList = t("context.list", {
    returnObjects: true,
  }) as string[];

  return (
    <>
      <section
        id="pricing-monthly-hero"
        className="
          relative flex w-full flex-col items-center justify-center
          px-6 sm:px-10 md:px-20
          pt-24 sm:pt-28 md:pt-32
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
              href="/pricing/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              {t("hero.actions.compare")}
            </Link>

            <Link
              href="/pricing/yearly"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              {t("hero.actions.yearly")}
            </Link>
          </div>
        </div>
      </section>

      <PricingSection
        country={country || "US"}
        isSection={false}
        billing="monthly"
      />

      <Section
        subtitle={t("context.title")}
        description={t("context.description")}
      >
        <ul className="mt-6 max-w-3xl mx-auto space-y-3 text-muted-foreground">
          {contextList.map((item: string, index: number) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </Section>
    </>
  );
}
