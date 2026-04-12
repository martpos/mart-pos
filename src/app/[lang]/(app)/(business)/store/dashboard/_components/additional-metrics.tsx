"use client";

import {
  CardTitle as TypographyCardTitle,
  Text,
} from "@/components/common/typography";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoneyDisplay } from "@/lib/finance/money";
import type { CountryCode } from "@/lib/geo/country-config";
import { useActiveStoreEnvironment, useStore } from "@features/stores";
import { useDashboard } from "@features/dashboard";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface TopSellingProductRow {
  rank: number;
  product_id: string;
  product_name: string;
  sku: string | null;
  total_qty: number;
  total_revenue: number;
}

interface LowStockProductRow {
  product_id: string;
  product_name: string;
  sku: string | null;
  on_hand: number;
  threshold: number;
}

interface EmployeeSalesComparisonRow {
  employee_id: string;
  employee_name: string;
  sales_count: number;
  total_sales: number;
  products_sold: number;
  total_profit: number;
}

function EmptyMetric({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-6 text-sm text-muted-foreground">
      {message}
    </div>
  );
}

function PanelShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-md border border-border/70 bg-background shadow-none">
      <div className="relative border-b border-border/60 bg-muted/20 px-6 py-6">
        <div className="min-h-14">
          <TypographyCardTitle>{title}</TypographyCardTitle>
        </div>
        <div className="mt-1 min-h-12 max-w-sm">
          <Text variant="muted">{description}</Text>
        </div>
      </div>
      <div className="relative px-6 py-6">{children}</div>
    </section>
  );
}

function MetricList({ children }: { children: React.ReactNode }) {
  return (
    <div className="divide-y divide-border/60 overflow-hidden rounded-md bg-muted/10">
      {children}
    </div>
  );
}

function MetricRow({
  eyebrow,
  title,
  subtitle,
  meta,
  trailing,
  trailingTone = "default",
  rank,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  trailing: string;
  trailingTone?: "default" | "danger" | "success" | "warning";
  rank?: number;
}) {
  const trailingClassName =
    trailingTone === "danger"
      ? "text-rose-600"
      : trailingTone === "warning"
        ? "text-amber-600"
        : trailingTone === "success"
        ? "text-emerald-600"
        : "text-foreground";
  const rankBadgeClassName =
    rank === 1
      ? "bg-amber-500/15 text-amber-700"
      : rank === 2
        ? "bg-slate-500/15 text-slate-700"
        : rank === 3
          ? "bg-orange-500/15 text-orange-700"
          : "bg-muted text-muted-foreground";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 px-4 py-4">
      <div className="min-w-0">
        <div className="mb-1 flex items-center gap-2">
          {rank ? (
            <span
              className={cn(
                "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[11px] font-semibold",
                rankBadgeClassName,
              )}
            >
              #{rank}
            </span>
          ) : null}
          {eyebrow ? (
            <div className="uppercase tracking-[0.18em]">
              <Text variant="caption" weight="semibold">
                {eyebrow}
              </Text>
            </div>
          ) : null}
        </div>
        <div className="truncate">
          <Text weight="semibold">{title}</Text>
        </div>
        {subtitle ? (
          <div className="mt-1">
            <Text variant="caption">{subtitle}</Text>
          </div>
        ) : null}
        {meta ? (
          <div className="mt-1.5">
            <Text variant="caption" weight="medium">
              {meta}
            </Text>
          </div>
        ) : null}
      </div>
      <div className="flex min-w-24 flex-col items-end justify-center text-right">
        <Text weight="semibold" className={trailingClassName}>
          {trailing}
        </Text>
      </div>
    </div>
  );
}

function AdditionalMetricsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-md border border-border/70 bg-background shadow-none"
        >
          <div className="border-b border-border/60 px-6 py-6">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-2 h-4 w-48" />
          </div>
          <div className="space-y-3 px-6 py-6">
            {Array.from({ length: 4 }).map((__, rowIndex) => (
              <Skeleton key={rowIndex} className="h-16 w-full" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdditionalMetrics() {
  const { t } = useTranslation("app-store-dashboard");
  const { activeStore, _hasHydrated, isLoaded } = useStore();
  const { environment } = useActiveStoreEnvironment(activeStore?.id);
  const { summaries } = useDashboard();

  const cachedData = activeStore?.id
    ? summaries[`${activeStore.id}:${environment}`]
    : null;

  if (!_hasHydrated || !isLoaded || !cachedData) {
    return <AdditionalMetricsSkeleton />;
  }

  const country = (activeStore?.country ?? "US") as CountryCode;
  const topSelling = (cachedData.top_selling_products ?? []) as TopSellingProductRow[];
  const lowStock = (cachedData.low_stock_products ?? []) as LowStockProductRow[];
  const employeeComparison =
    (cachedData.employee_sales_comparison ?? []) as EmployeeSalesComparisonRow[];

  return (
    <div className="grid grid-cols-1 gap-4 @4xl/main:grid-cols-3">
      <PanelShell
        title={t("page.topSellingProducts", {
          defaultValue: "Productos más vendidos",
        })}
        description={t("page.topSellingProductsDescription", {
          defaultValue: "Ranking por unidades e ingresos del período actual.",
        })}
      >
          {topSelling.length === 0 ? (
            <EmptyMetric
              message={t("page.noTopSellingProducts", {
                defaultValue: "No hay productos vendidos para este período.",
              })}
            />
          ) : (
            <MetricList>
              {topSelling.slice(0, 5).map((product) => (
                <MetricRow
                  key={product.product_id}
                  rank={product.rank}
                  title={product.product_name}
                  subtitle={product.sku || t("summary.na", { defaultValue: "N/A" })}
                  meta={t("page.unitsSold", {
                    defaultValue: "{{count}} unidades vendidas",
                    count: Number(product.total_qty || 0),
                  })}
                  trailing={formatMoneyDisplay(
                    Number(product.total_revenue || 0),
                    country,
                  )}
                />
              ))}
            </MetricList>
          )}
      </PanelShell>

      <PanelShell
        title={t("page.lowStockProducts", {
          defaultValue: "Productos con stock bajo",
        })}
        description={t("page.lowStockProductsDescription", {
          defaultValue: "Productos activos por debajo del umbral configurado.",
        })}
      >
          {lowStock.length === 0 ? (
            <EmptyMetric
              message={t("page.noLowStockProducts", {
                defaultValue: "No hay productos con stock bajo.",
              })}
            />
          ) : (
            <MetricList>
              {lowStock.slice(0, 5).map((product) => (
                <MetricRow
                  key={product.product_id}
                  title={product.product_name}
                  subtitle={product.sku || t("summary.na", { defaultValue: "N/A" })}
                  meta={t("page.threshold", {
                    defaultValue: "Umbral {{count}}",
                    count: Number(product.threshold || 0),
                  })}
                  trailing={t("page.stockUnits", {
                    defaultValue: "{{count}} en stock",
                    count: Number(product.on_hand || 0),
                  })}
                  trailingTone={
                    Number(product.on_hand || 0) < 0
                      ? "danger"
                      : Number(product.on_hand || 0) <= Number(product.threshold || 0)
                        ? "warning"
                        : "default"
                  }
                />
              ))}
            </MetricList>
          )}
      </PanelShell>

      <PanelShell
        title={t("page.employeeComparison", {
          defaultValue: "Comparación por empleado",
        })}
        description={t("page.employeeComparisonDescription", {
          defaultValue: "Ventas, productos e ingresos por empleado activo.",
        })}
      >
          {employeeComparison.length === 0 ? (
            <EmptyMetric
              message={t("page.noEmployeeComparison", {
                defaultValue: "No hay ventas de empleados para este período.",
              })}
            />
          ) : (
            <MetricList>
              {employeeComparison.slice(0, 5).map((employee, index) => (
                <MetricRow
                  key={employee.employee_id}
                  rank={index + 1}
                  title={employee.employee_name}
                  subtitle={t("page.employeeComparisonSubtitle", {
                    defaultValue: "{{sales}} ventas · {{products}} productos",
                    sales: Number(employee.sales_count || 0),
                    products: Number(employee.products_sold || 0),
                  })}
                  meta={t("page.employeeComparisonProfit", {
                    defaultValue: "Ganancia {{profit}}",
                    profit: formatMoneyDisplay(
                      Number(employee.total_profit || 0),
                      country,
                    ),
                  })}
                  trailing={formatMoneyDisplay(
                    Number(employee.total_sales || 0),
                    country,
                  )}
                />
              ))}
            </MetricList>
          )}
      </PanelShell>
    </div>
  );
}
