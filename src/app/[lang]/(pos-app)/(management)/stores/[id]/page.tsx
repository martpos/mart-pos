import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import { DollarSign, Package, Percent, TrendingUp } from "lucide-react";
import { ChartBarInteractive } from "./components/chart-total-sales";

export default async function StoreDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

  // 📊 Fetch monthly sales comparison RPC
  const { data: monthlySummary, error: summaryError } = await supabase.rpc(
    "get_monthly_sales_comparison",
    { p_store_id: storeId }
  );

  if (summaryError) {
    console.error("Error fetching monthly summary:", summaryError);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Store Dashboard
        </h2>
        <p className="text-muted-foreground text-sm">
          A quick glance at your store’s current status and performance.
        </p>
      </div>

      {/* Monthly Performance Section */}
      {monthlySummary && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Sales"
            value={`$${Number(monthlySummary.total_sales.value).toLocaleString()}`}
            change={monthlySummary.total_sales.change_percent}
            trend={monthlySummary.total_sales.trend}
            description={monthlySummary.total_sales.description}
            icon={<DollarSign className="h-5 w-5 text-muted-foreground" />}
          />
          <MetricCard
            title="Products Sold"
            value={monthlySummary.products_sold.value.toLocaleString()}
            change={monthlySummary.products_sold.change_percent}
            trend={monthlySummary.products_sold.trend}
            description={monthlySummary.products_sold.description}
            icon={<Package className="h-5 w-5 text-muted-foreground" />}
          />
          <MetricCard
            title="Best Seller"
            value={monthlySummary.best_selling_product.name}
            change={monthlySummary.best_selling_product.quantity}
            trend={monthlySummary.best_selling_product.trend}
            description={monthlySummary.best_selling_product.description}
            icon={<TrendingUp className="h-5 w-5 text-muted-foreground" />}
          />
          <MetricCard
            title="Total Profit"
            value={`$${Number(monthlySummary.total_profit.value).toLocaleString()}`}
            change={monthlySummary.total_profit.change_percent}
            trend={monthlySummary.total_profit.trend}
            description={monthlySummary.total_profit.description}
            icon={<Percent className="h-5 w-5 text-muted-foreground" />}
          />
        </div>
      )}

      <ChartBarInteractive storeId={storeId} />
    </div>
  );
}

/* ---------- Metric Card for Monthly Summary ---------- */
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
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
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
