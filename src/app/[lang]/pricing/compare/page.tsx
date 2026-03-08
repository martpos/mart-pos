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
import initTranslations from "@/i18n";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import { getPlans } from "@/lib/billing/get-plans";
import {
  absoluteUrl,
  cn,
  constructMetadata,
  getOpenGraphLocale,
} from "@/lib/utils";
import { IconCheck, IconX } from "@tabler/icons-react";
import { Metadata } from "next";
import Link from "next/link";

interface Props {
  params: Promise<{
    lang: string;
  }>;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;

  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = `${baseUrl}/${lang}`;

  const metadata = constructMetadata({
    title: t("pricing_compare.title"),
    description: t("pricing_compare.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("pricing_compare.title")}`, lang),
    lang,
  });

  return {
    ...metadata,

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
      locale: getOpenGraphLocale(lang),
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
  const { t } = await initTranslations(lang, ["pricing-compare"]);

  const isColombia = lang === "es-CO";

  const plans = getPlans("core", "both").filter((p) => {
    if (p.name === "free") return true;
    return isColombia ? p.name.endsWith("_co") : !p.name.endsWith("_co");
  });

  type PlanRenderableValue = number | boolean | string | null;

  const renderValue = (value: PlanRenderableValue | undefined) => {
    if (value === undefined || value === null) {
      return <span className="font-medium">{t("table.unlimited")}</span>;
    }

    if (typeof value === "boolean") {
      return (
        <span
          className={cn(
            "text-lg text-center flex items-center justify-center w-full font-semibold",
            value ? "text-primary" : "text-muted-foreground"
          )}
        >
          {value ? (
            <IconCheck className="w-4 h-4" />
          ) : (
            <IconX className="w-4 h-4" />
          )}
        </span>
      );
    }

    return value;
  };

  const planLabel = (name: string) => name.replace("_co", "").toUpperCase();

  type PlanRowKey =
    | "max_stores"
    | "max_cash_registers"
    | "max_employees"
    | "max_products"
    | "max_sales_per_month"
    | "employee_photo"
    | "product_image"
    | "employee_cards"
    | "watermark_free_receipts"
    | "support_level";

  const rows: { key: PlanRowKey }[] = [
    { key: "max_stores" },
    { key: "max_cash_registers" },
    { key: "max_employees" },
    { key: "max_products" },
    { key: "max_sales_per_month" },
    { key: "employee_photo" },
    { key: "product_image" },
    { key: "employee_cards" },
    { key: "watermark_free_receipts" },
    { key: "support_level" },
  ];

  return (
    <Section
      title={t("section.title")}
      subtitle={t("section.subtitle")}
      description={t("section.description")}
    >
      <div className="flex flex-col items-center min-w-full gap-10">
        {/* ACTIONS */}
        <div className="flex flex-wrap justify-center gap-3">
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
        </div>

        <div className="rounded-2xl w-full border bg-background overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/70">
                <TableHead className="w-[260px] sticky left-0 bg-background z-10 font-semibold">
                  {t("table.feature")}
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
              {rows.map((row, index) => (
                <TableRow
                  key={row.key}
                  className={cn(index % 2 === 0 && "bg-muted/30")}
                >
                  <TableCell className="font-medium sticky left-0 bg-background z-10">
                    {t(`table.rows.${row.key}`)}
                  </TableCell>

                  {plans.map((plan) => (
                    <TableCell key={plan.id} className="text-center">
                      {renderValue(plan[row.key as keyof typeof plan])}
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
