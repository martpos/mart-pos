import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { basePlans } from "@/data/plans";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { absoluteUrl, constructMetadata } from "@/lib/utils";
import { Metadata } from "next";
import { getSiteConfig } from "@/lib/get-site-config";
import initTranslations from "@/i18n";

interface Props {
  params: Promise<{
    lang: string;
  }>;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = isEs ? `${baseUrl}/es` : `${baseUrl}/en`;

  const metadata = constructMetadata({
    title: t("pricing_compare.title"),
    description: t("pricing_compare.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("pricing_compare.title")}`, lang),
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
      title: t("pricing_compare.ogTitle"),
      description: t("pricing_compare.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(
            `/${lang}/og?title=${t("pricing_compare.ogTitle")}`,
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
      title: t("pricing_compare.twitterTitle"),
      description: t("pricing_compare.twitterDescription"),
      images: [
        absoluteUrl(
          `/${lang}/og?title=${t("pricing_compare.twitterTitle")}`,
          lang
        ),
      ],
    },
  };
}

export default async function PricingComparisonPage({ params }: Props) {
  const { lang } = await params;

  const isColombia = lang === "es-CO";

  const plans = basePlans
    .filter((p) => p.name !== "free")
    .filter((p) =>
      isColombia ? p.name.endsWith("_co") : !p.name.endsWith("_co")
    );

  const renderValue = (value: number | boolean | null) => {
    if (value === null) return <span className="font-medium">Ilimitado</span>;

    if (typeof value === "boolean")
      return (
        <span
          className={cn(
            "text-lg font-semibold",
            value ? "text-primary" : "text-muted-foreground"
          )}
        >
          {value ? "✓" : "—"}
        </span>
      );

    return value;
  };

  const planLabel = (name: string) => name.replace("_co", "").toUpperCase();

  return (
    <Section
      title="Pricing"
      subtitle="Comparación de planes"
      description="Compara las funcionalidades y límites de cada plan de Mart POS para elegir la mejor opción según el tamaño y las necesidades de tu negocio."
    >
      <div className="flex items-center flex-col min-w-full gap-10">
        <div className="flex flex-wrap justify-center gap-3">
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
        </div>

        {/* Tabla como card */}
        <div className="rounded-2xl w-full border bg-background shadow-sm overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/70">
                <TableHead className="w-[260px] sticky left-0 bg-background z-10 font-semibold">
                  Funcionalidad
                </TableHead>

                {plans.map((plan) => (
                  <TableHead
                    key={plan.id}
                    className="text-center font-semibold tracking-wide"
                  >
                    {planLabel(plan.name)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {[
                { label: "Tiendas", key: "max_stores" },
                { label: "Cajas registradoras", key: "max_cash_registers" },
                { label: "Empleados", key: "max_employees" },
                { label: "Productos", key: "max_products" },
                { label: "Ventas por mes", key: "max_sales_per_month" },
                { label: "Foto de empleados", key: "employee_photo" },
                { label: "Imagen de productos", key: "product_image" },
                { label: "Carnet de empleados", key: "employee_cards" },
                {
                  label: "Recibos sin marca de agua",
                  key: "watermark_free_receipts",
                },
                { label: "Nivel de soporte", key: "support_level" },
              ].map((row, index) => (
                <TableRow
                  key={row.key}
                  className={cn(index % 2 === 0 && "bg-muted/30")}
                >
                  <TableCell className="font-medium sticky bg-background left-0 z-10">
                    {row.label}
                  </TableCell>

                  {plans.map((plan) => (
                    <TableCell key={plan.id} className="text-center">
                      {renderValue(plan[row.key])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </Section>
  );
}
