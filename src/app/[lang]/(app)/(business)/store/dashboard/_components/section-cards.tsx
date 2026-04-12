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
import { getDashboardSummary } from "@features/dashboard";
import { useDashboard } from "@features/dashboard";
import { usePOSSession } from "@features/pos";
import { useActiveStoreEnvironment } from "@features/stores";
import { useStore } from "@features/stores";
import {
  IconAlertCircle,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function mapDashboardText(
  t: (key: string, options?: any) => string,
  value?: string | null,
) {
  if (!value) return "";
  return t(`summary.codes.${value}`, { defaultValue: value });
}

export function SectionCards() {
  const { t } = useTranslation("app-store-dashboard");
  const { activeStore, _hasHydrated, isLoaded, fetchStores } = useStore();
  const { environment } = useActiveStoreEnvironment(activeStore?.id);
  const { currentEmployee } = usePOSSession();
  const { summaries, setSummary } = useDashboard();

  const cachedData = activeStore?.id
    ? summaries[`${activeStore.id}:${environment}`]
    : null;

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      if (!_hasHydrated || !isLoaded || !activeStore?.id || !currentEmployee?.id)
        return;
      if (!cachedData) setIsLoading(true);

      try {
        const summary = await getDashboardSummary(
          activeStore.id,
          environment,
          currentEmployee.id,
        );
        if (!active) return;

        if (
          summary.error &&
          (summary.error.message === "ACCESS_DENIED_NOT_IN_STORE" ||
            summary.error.message === "ACCESS_DENIED_INSUFFICIENT_AUTH_ROLE")
        ) {
          await fetchStores(true);
          return;
        }

        if (summary.error) {
          return;
        }

        if (active) {
          setSummary(activeStore.id, environment, summary.data);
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
  }, [
    activeStore?.id,
    environment,
    currentEmployee?.id,
    _hasHydrated,
    isLoaded,
  ]);

  if (
    !isLoaded ||
    !_hasHydrated ||
    !currentEmployee?.id ||
    (isLoading && !cachedData)
  ) {
    return <SectionCardsSkeleton />;
  }

  const data = cachedData;
  if (!data) return <EmptyState message={t("summary.errors.loadMetrics")} />;

  const stats = [
    {
      title: t("summary.cards.totalRevenue"),
      value: `$${Number(data.total_sales.value).toLocaleString()}`,
      change: `${data.total_sales.change_percent >= 0 ? "+" : ""}${data.total_sales.change_percent}%`,
      isNegative: data.total_sales.change_percent < 0,
      description: mapDashboardText(t, data.total_sales.trend),
      subDescription: mapDashboardText(t, data.total_sales.description),
    },
    {
      title: t("summary.cards.productsSold"),
      value: data.products_sold.value.toLocaleString(),
      change: `${data.products_sold.change_percent >= 0 ? "+" : ""}${data.products_sold.change_percent}%`,
      isNegative: data.products_sold.change_percent < 0,
      description: mapDashboardText(t, data.products_sold.trend),
      subDescription: mapDashboardText(t, data.products_sold.description),
    },
    {
      title: t("summary.cards.bestSeller"),
      value:
        mapDashboardText(t, data.best_selling_product.name) || t("summary.na"),
      change: `${data.best_selling_product.quantity}%`,
      isNegative: false,
      description: mapDashboardText(t, data.best_selling_product.trend),
      subDescription: mapDashboardText(
        t,
        data.best_selling_product.description,
      ),
    },
    {
      title: t("summary.cards.totalProfit"),
      value: `$${Number(data.total_profit.value).toLocaleString()}`,
      change: `${data.total_profit.change_percent >= 0 ? "+" : ""}${data.total_profit.change_percent}%`,
      isNegative: data.total_profit.change_percent < 0,
      description: mapDashboardText(t, data.total_profit.trend),
      subDescription: mapDashboardText(t, data.total_profit.description),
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
                    "text-red-500/80 text-xs border-none bg-red-500/30":
                      item.isNegative,
                    "text-green-600 text-xs border-none bg-green-500/30":
                      !item.isNegative,
                  })}
                >
                  <TrendIcon className="size-4!" />
                  {item.change}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1.5 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                {item.description}
                <TrendIcon className="size-4! text-muted-foreground" />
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

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-32 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
      <IconAlertCircle className="mr-2 size-5" />
      {message}
    </div>
  );
}
