import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import { DollarSign, Package, Percent, TrendingUp } from "lucide-react";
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

      {monthlySummary && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title={t("dashboard.metrics.total_sales")}
            value={`$${Number(monthlySummary.total_sales.value).toLocaleString()}`}
            change={monthlySummary.total_sales.change_percent}
            trend={
              monthlySummary.total_sales.trend === "up"
                ? t("dashboard.trend.positive")
                : t("dashboard.trend.negative")
            }
            description={monthlySummary.total_sales.description}
            icon={<DollarSign className="h-5 w-5 text-muted-foreground" />}
          />

          <MetricCard
            title={t("dashboard.metrics.products_sold")}
            value={monthlySummary.products_sold.value.toLocaleString()}
            change={monthlySummary.products_sold.change_percent}
            trend={
              monthlySummary.products_sold.trend === "up"
                ? t("dashboard.trend.positive")
                : t("dashboard.trend.negative")
            }
            description={monthlySummary.products_sold.description}
            icon={<Package className="h-5 w-5 text-muted-foreground" />}
          />

          <MetricCard
            title={t("dashboard.metrics.best_seller")}
            value={monthlySummary.best_selling_product.name}
            change={monthlySummary.best_selling_product.quantity}
            trend={
              monthlySummary.best_selling_product.trend === "up"
                ? t("dashboard.trend.positive")
                : t("dashboard.trend.negative")
            }
            description={monthlySummary.best_selling_product.description}
            icon={<TrendingUp className="h-5 w-5 text-muted-foreground" />}
          />

          <MetricCard
            title={t("dashboard.metrics.total_profit")}
            value={`$${Number(monthlySummary.total_profit.value).toLocaleString()}`}
            change={monthlySummary.total_profit.change_percent}
            trend={
              monthlySummary.total_profit.trend === "up"
                ? t("dashboard.trend.positive")
                : t("dashboard.trend.negative")
            }
            description={monthlySummary.total_profit.description}
            icon={<Percent className="h-5 w-5 text-muted-foreground" />}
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
}: {
  title: string;
  value: string | number;
  change: number;
  trend: string;
  description: string;
  icon: React.ReactNode;
}) {
  const positive = change >= 0;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-sans">{title}</CardTitle>
        {icon}
      </CardHeader>

      <CardContent>
        <p className="text-xl font-semibold">{value}</p>
        <p
          className={`text-sm font-medium ${
            positive ? "text-green-600" : "text-red-600"
          }`}
        >
          {positive ? "+" : ""}
          {change?.toFixed(1)}% — {trend}
        </p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
