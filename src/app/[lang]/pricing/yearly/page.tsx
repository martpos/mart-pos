import PricingSection from "@/components/sections/pricing";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Section from "@/components/section";
import { absoluteUrl, constructMetadata } from "@/lib/utils";
import { Metadata } from "next";
import { getSiteConfig } from "@/lib/get-site-config";
import initTranslations from "@/i18n";

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = isEs ? `${baseUrl}/es` : `${baseUrl}/en`;

  const metadata = constructMetadata({
    title: t("pricing_yearly.title"),
    description: t("pricing_yearly.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("pricing_yearly.title")}`, lang),
    lang,
  });

  return {
    ...metadata,
    alternates: {
      canonical: `${baseUrl}/en`,
      languages: {
        en: `${baseUrl}/es`,
        es: `${baseUrl}/es`,
      },
    },
    icons: "/favicon.ico",
    openGraph: {
      title: t("pricing_yearly.ogTitle"),
      description: t("pricing_yearly.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(
            `/${lang}/og?title=${t("pricing_yearly.ogTitle")}`,
            lang
          ),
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
      title: t("pricing_yearly.twitterTitle"),
      description: t("pricing_yearly.twitterDescription"),
      images: [
        absoluteUrl(
          `/${lang}/og?title=${t("pricing_yearly.twitterTitle")}`,
          lang
        ),
      ],
    },
  };
}

export default function YearlyPage() {
  return (
    <>
      {/* HERO */}
      <section
        id="pricing-yearly-hero"
        className="relative flex w-full flex-col items-center justify-center
        px-6 sm:px-10 md:px-20
        pt-24 sm:pt-28 md:pt-32"
      >
        <div className="max-w-3xl text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Planes anuales
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-7">
            Ahorra pagando por año. Activa una prueba gratuita de 30 días sin
            tarjeta y obtén un precio preferencial para escalar tu tienda con
            Mart POS.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href="/pricing/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Comparar planes
            </Link>

            <Link
              href="/pricing/monthly"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              Ver planes mensuales
            </Link>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <PricingSection isSection={false} billing="yearly" />

      {/* CONTEXTO */}
      <Section
        subtitle="¿Para quién es el plan anual?"
        description="El plan anual está diseñado para negocios establecidos que buscan estabilidad, ahorro y costos predecibles durante todo el año."
      >
        <ul className="mt-6 max-w-3xl mx-auto space-y-3 text-muted-foreground">
          <li>Tiendas con ventas constantes</li>
          <li>Negocios que quieren reducir costos a largo plazo</li>
          <li>Supermercados y minimarkets en crecimiento</li>
          <li>Empresas con múltiples sucursales</li>
        </ul>
      </Section>
    </>
  );
}
