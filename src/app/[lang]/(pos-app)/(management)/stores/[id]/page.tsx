import { getDashboardText } from "@/lib/dashboard-codes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import {
  IconCurrencyDollar,
  IconPackage,
  IconPercentage,
  IconTrendingUp,
} from "@tabler/icons-react";
import { ChartBarInteractive } from "./components/chart-total-sales";
import { HeaderSection } from "./components/header-section";
import initTranslations from "@/i18n";

export default async function StoreDashboardPage({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId, lang } = await params;
  const { t } = await initTranslations(lang, ["store"]);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const endOfMonth = new Date();

  const { data: wasteSummary } = await supabase.rpc(
    "get_waste_vs_sales_summary",
    {
      p_store_id: storeId,
      p_start_date: startOfMonth.toISOString(),
      p_end_date: endOfMonth.toISOString(),
    }
  );

  const { data: monthlySummary } = await supabase.rpc(
    "get_monthly_sales_comparison",
    { p_store_id: storeId }
  );

  return (
    <div className="space-y-8">
      <HeaderSection
        title={t("dashboard.title")}
        description={t("dashboard.description")}
      />

      {wasteSummary && (
        <MetricCard
          title={t("dashboard.metrics.waste")}
          value={`$${Number(wasteSummary.waste_total).toLocaleString()}`}
          change={Number(wasteSummary.waste_percentage)}
          trend={
            wasteSummary.waste_percentage > 0 ? "WASTE_PRESENT" : "NO_WASTE"
          }
          description="WASTE_VS_SALES"
          icon={<IconTrendingUp className="h-5 w-5 text-muted-foreground" />}
          lang={lang}
        />
      )}

      {monthlySummary && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <MetricCard
            title={t("dashboard.metrics.total_sales")}
            value={`$${Number(
              monthlySummary.total_sales.value
            ).toLocaleString()}`}
            change={monthlySummary.total_sales.change_percent}
            trend={getDashboardText(monthlySummary.total_sales.trend, lang)}
            description={getDashboardText(
              monthlySummary.total_sales.description,
              lang
            )}
            icon={
              <IconCurrencyDollar className="h-5 w-5 text-muted-foreground" />
            }
            lang={lang}
          />

          <MetricCard
            title={t("dashboard.metrics.products_sold")}
            value={monthlySummary.products_sold.value.toLocaleString()}
            change={monthlySummary.products_sold.change_percent}
            trend={getDashboardText(monthlySummary.products_sold.trend, lang)}
            description={getDashboardText(
              monthlySummary.products_sold.description,
              lang
            )}
            icon={<IconPackage className="h-5 w-5 text-muted-foreground" />}
            lang={lang}
          />

          <MetricCard
            title={t("dashboard.metrics.best_seller")}
            value={monthlySummary.best_selling_product.name}
            change={monthlySummary.best_selling_product.quantity}
            trend={getDashboardText(
              monthlySummary.best_selling_product.trend,
              lang
            )}
            description={getDashboardText(
              monthlySummary.best_selling_product.description,
              lang
            )}
            icon={<IconTrendingUp className="h-5 w-5 text-muted-foreground" />}
            lang={lang}
          />

          <MetricCard
            title={t("dashboard.metrics.total_profit")}
            value={`$${Number(
              monthlySummary.total_profit.value
            ).toLocaleString()}`}
            change={monthlySummary.total_profit.change_percent}
            trend={getDashboardText(monthlySummary.total_profit.trend, lang)}
            description={getDashboardText(
              monthlySummary.total_profit.description,
              lang
            )}
            icon={<IconPercentage className="h-5 w-5 text-muted-foreground" />}
            lang={lang}
          />
        </div>
      )}

      <ChartBarInteractive storeId={storeId} />
    </div>
  );
}

function MetricCard({
  title,
  value,
  change,
  trend,
  description,
  icon,
  lang,
}: {
  title: string;
  value: string | number;
  change: number;
  trend: string; // semantic code!
  description: string; // semantic code!
  icon: React.ReactNode;
  lang: string;
}) {
  const isNoSales = value === "NO_SALES";
  const positive = change >= 0;

  const trendText = getDashboardText(trend as any, lang);
  const descriptionText = getDashboardText(description as any, lang);
  const valueText = isNoSales
    ? getDashboardText("NO_SALES" as any, lang)
    : value;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-sans">{title}</CardTitle>
        {icon}
      </CardHeader>

      <CardContent>
        {/* VALUE */}
        <p className="text-xl font-semibold">{valueText}</p>

        {/* TREND + CHANGE */}
        {!isNoSales && (
          <p
            className={`text-sm font-medium ${
              positive ? "text-green-600" : "text-red-600"
            }`}
          >
            {positive ? "+" : ""}
            {change?.toFixed(1)}% — {trendText}
          </p>
        )}

        {/* DESCRIPTION */}
        <p className="text-sm text-muted-foreground">{descriptionText}</p>
      </CardContent>
    </Card>
  );
}
