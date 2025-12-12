import Link from "next/link";
import Image from "next/image";

import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { absoluteUrl, cn, constructMetadata } from "@/lib/utils";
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
    title: t("pricing.title"),
    description: t("pricing.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("pricing.title")}`, lang),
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
      locale: isEs ? "es_ES" : "en_US",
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

export default function PricingPage() {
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
            Planes y precios
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-7">
            Elige el plan de Mart POS que mejor se adapte a tu tienda. Comienza
            con una prueba gratuita de 30 días sin tarjeta y paga mes a mes o
            ahorra con planes anuales.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href="/pricing/monthly"
              className={cn(buttonVariants({ variant: "default" }))}
            >
              Ver planes mensuales
            </Link>

            <Link
              href="/pricing/yearly"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              Ver planes anuales
            </Link>

            <Link
              href="/pricing/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Comparar planes
            </Link>
          </div>
        </div>
      </section>

      <section className="relative bg-muted/30 py-24">
        <div className="container mx-auto px-6 max-w-6xl grid gap-12 md:grid-cols-2 items-center">
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold">
              Todo lo que tu tienda necesita para vender
            </h2>

            <p className="text-muted-foreground leading-7">
              Todos los planes de Mart POS incluyen ventas rápidas, inventario
              en tiempo real, control por empleados, multi-tienda y soporte
              optimizado para negocios en Colombia.
            </p>
          </div>

          <div className="relative rounded-xl overflow-hidden border bg-background shadow-sm">
            <Image
              src="/pos/dark/pos.png"
              alt="Vista del sistema Mart POS"
              width={1200}
              height={600}
              className="w-full h-auto"
              priority
            />
          </div>
        </div>
      </section>

      <Section
        subtitle="¿Plan mensual o plan anual?"
        description="Ambas opciones ofrecen acceso completo a Mart POS. La diferencia está en la forma de pago y el ahorro."
      >
        <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          <div className="rounded-xl border p-6 bg-background">
            <h3 className="text-lg font-semibold">Plan mensual</h3>

            <p className="mt-3 text-muted-foreground">
              Ideal para comenzar sin compromiso. Paga mes a mes, prueba el
              sistema y escala cuando tu tienda lo necesite.
            </p>

            <Link
              href="/pricing/monthly"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 inline-flex"
              )}
            >
              Ver planes mensuales
            </Link>
          </div>

          <div className="rounded-xl border p-6 bg-background">
            <h3 className="text-lg font-semibold">Plan anual</h3>

            <p className="mt-3 text-muted-foreground">
              Pensado para negocios establecidos. Ahorra pagando por año y
              mantén costos predecibles durante todo el período.
            </p>

            <Link
              href="/pricing/yearly"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 inline-flex"
              )}
            >
              Ver planes anuales
            </Link>
          </div>
        </div>
      </Section>

      <Section
        subtitle="¿Aún no estás seguro?"
        description="Compara las funciones y límites de cada plan para tomar la mejor decisión para tu negocio."
      >
        <div className="flex justify-center">
          <Link
            href="/pricing/compare"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            Comparar planes
          </Link>
        </div>
      </Section>
    </>
  );
}
