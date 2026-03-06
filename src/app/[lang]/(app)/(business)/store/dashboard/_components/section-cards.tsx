"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { isIgnorableNavigationError } from "@/lib/errors/is-ignorable-navigation-error";
import { cn } from "@/lib/utils";
import { getDashboardSummary } from "@/pos/actions/dashboard";
import { useDashboard } from "@/pos/hooks/use-dashboard";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { useStore } from "@/pos/hooks/use-stores";
import {
  IconAlertCircle,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";

const DASHBOARD_CODE_TEXT: Record<string, string> = {
  SALES_UP: "Ventas subieron este mes",
  SALES_DOWN: "Ventas bajaron este mes",
  PRODUCTS_UP: "Se vendieron mas productos",
  PRODUCTS_DOWN: "Se vendieron menos productos",
  BEST_SELLING_THIS_MONTH: "Producto mas vendido del mes",
  PROFIT_UP: "Ganancia subio este mes",
  PROFIT_DOWN: "Ganancia bajo este mes",
  MONTH_COMPARISON: "Comparado con el mes pasado",
  HIGHEST_INVENTORY_TURNOVER: "Mayor rotacion del inventario",
  PROFIT_MARGIN_COMPARISON: "Comparacion de ganancia mensual",
  NO_SALES: "Sin ventas",
};

function mapDashboardText(value?: string | null) {
  if (!value) return "";
  return DASHBOARD_CODE_TEXT[value] ?? value;
}

export function SectionCards() {
  const { activeStore, _hasHydrated, isLoaded, fetchStores } = useStore();
  const { currentEmployee } = usePOSSession();
  const { summaries, setSummary } = useDashboard();

  const cachedData = activeStore?.id ? summaries[activeStore.id] : null;

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      if (!_hasHydrated || !isLoaded || !activeStore?.id) return;
      if (!cachedData) setIsLoading(true);

      try {
        const summary = await getDashboardSummary(
          activeStore.id,
          currentEmployee?.id ?? null,
        );
        if (!active) return;

        if (
          summary.error &&
          summary.error.message === "ACCESS_DENIED_NOT_IN_STORE"
        ) {
          await fetchStores(true);
          return;
        }

        if (active) {
          setSummary(activeStore.id, summary.data);
        }
      } catch (err: any) {
        if (!isIgnorableNavigationError(err) && err) {
          await fetchStores();
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadStats();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStore?.id, currentEmployee?.id, _hasHydrated, isLoaded]);

  if (!isLoaded || (isLoading && !cachedData) || !_hasHydrated) {
    return <SectionCardsSkeleton />;
  }

  const data = cachedData;
  if (!data) return <EmptyState />;

  const stats = [
    {
      title: "Total Revenue",
      value: `$${Number(data.total_sales.value).toLocaleString()}`,
      change: `${data.total_sales.change_percent >= 0 ? "+" : ""}${data.total_sales.change_percent}%`,
      isNegative: data.total_sales.change_percent < 0,
      description: mapDashboardText(data.total_sales.trend),
      subDescription: mapDashboardText(data.total_sales.description),
    },
    {
      title: "Products Sold",
      value: data.products_sold.value.toLocaleString(),
      change: `${data.products_sold.change_percent >= 0 ? "+" : ""}${data.products_sold.change_percent}%`,
      isNegative: data.products_sold.change_percent < 0,
      description: mapDashboardText(data.products_sold.trend),
      subDescription: mapDashboardText(data.products_sold.description),
    },
    {
      title: "Best Seller",
      value: mapDashboardText(data.best_selling_product.name) || "N/A",
      change: `${data.best_selling_product.quantity}%`,
      isNegative: false,
      description: mapDashboardText(data.best_selling_product.trend),
      subDescription: mapDashboardText(data.best_selling_product.description),
    },
    {
      title: "Total Profit",
      value: `$${Number(data.total_profit.value).toLocaleString()}`,
      change: `${data.total_profit.change_percent >= 0 ? "+" : ""}${data.total_profit.change_percent}%`,
      isNegative: data.total_profit.change_percent < 0,
      description: mapDashboardText(data.total_profit.trend),
      subDescription: mapDashboardText(data.total_profit.description),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {stats.map((item) => {
        const TrendIcon = item.isNegative ? IconTrendingDown : IconTrendingUp;
        return (
          <Card key={item.title + item.description}>
            <CardHeader>
              <CardDescription>{item.title}</CardDescription>
              <CardTitle className="text-xl line-clamp-1 font-semibold @[250px]/card:text-3xl">
                {item.value}
              </CardTitle>
              <CardAction>
                <Badge
                  variant="outline"
                  className={cn({
                    "text-red-500/80 border-red-500/30": item.isNegative,
                    "text-emerald-600 border-emerald-500/30": !item.isNegative,
                  })}
                >
                  <TrendIcon className="size-4" />
                  {item.change}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1.5 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                {item.description}
                <TrendIcon className="size-4 opacity-60" />
              </div>
              <div className="text-muted-foreground">{item.subDescription}</div>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}

function SectionCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="shadow-none">
          <CardHeader>
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-24 mb-2" />
              <div className="mt-2">
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardFooter className="flex-col items-start gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-32 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
      <IconAlertCircle className="mr-2 size-5" />
      No se pudieron cargar las métricas.
    </div>
  );
}
