"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { isIgnorableNavigationError } from "@/lib/errors/is-ignorable-navigation-error";
import { useStore } from "@/hooks/pos/use-stores";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardMetris } from "@/actions/dashboard";
import { useDashboard } from "@/hooks/pos/use-dashboard";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useTranslation } from "react-i18next";

export function ChartAreaInteractive() {
  const { t, i18n } = useTranslation("app-store-dashboard");
  const isMobile = useIsMobile();
  const { activeStore, isLoaded, _hasHydrated, fetchStores } = useStore();
  const { currentEmployee } = usePOSSession();
  const { trends, setTrend } = useDashboard();
  const chartConfig = {
    total: {
      label: t("chart.config.sold"),
      color: "var(--chart-1)",
    },
  } satisfies ChartConfig;

  const [timeRange, setTimeRange] = React.useState("3m");

  const trendKey = activeStore?.id ? `${activeStore.id}-${timeRange}` : null;
  const cachedData = trendKey ? trends[trendKey] : null;

  const [isLoading, setIsLoading] = React.useState(!cachedData);

  React.useEffect(() => {
    let active = true;

    async function fetchData() {
      if (!_hasHydrated || !isLoaded || !activeStore?.id) return;

      if (!cachedData) setIsLoading(true);

      try {
        const result = await getDashboardMetris(
          activeStore.id,
          timeRange,
          currentEmployee?.id ?? null,
        );
        if (!active) return;

        if (result.error) {
          if (result.error.message === "ACCESS_DENIED_NOT_IN_STORE") {
            await fetchStores(true);
          }
          return;
        }

        const formatted = (result.data ?? []).map((row: any) => ({
          date: row.period,
          total: Number(row.total_sales) || 0,
        }));

        if (active) {
          setTrend(activeStore.id, timeRange, formatted);
        }
      } catch (error) {
        if (!isIgnorableNavigationError(error)) {
          console.error(t("chart.errors.fetchTrendMetrics"), error);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void fetchData();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStore?.id, currentEmployee?.id, timeRange, isLoaded, _hasHydrated]);

  React.useEffect(() => {
    if (isMobile) setTimeRange("7d");
  }, [isMobile]);

  const formatXAxisLabel = (value: string) => {
    if (["1h", "1d"].includes(timeRange)) return value;
    const date = new Date(value);
    const locale = i18n.resolvedLanguage === "en" ? "en-US" : "es-CO";
    return date.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
    });
  };

  const showSkeleton = (isLoading && !cachedData) || !isLoaded || !_hasHydrated;

  return (
    <Card className="@container/card shadow-none">
      <CardHeader>
        <CardTitle>{t("chart.title")}</CardTitle>
        <CardDescription>
          {t("chart.description")}
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={(value) => value && setTimeRange(value)}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
          >
            <ToggleGroupItem value="3m">3M</ToggleGroupItem>
            <ToggleGroupItem value="30d">30D</ToggleGroupItem>
            <ToggleGroupItem value="7d">7D</ToggleGroupItem>
            <ToggleGroupItem value="1d">1D</ToggleGroupItem>
            <ToggleGroupItem value="1h">1H</ToggleGroupItem>
          </ToggleGroup>

          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="flex w-40 @[767px]/card:hidden" size="sm">
              <SelectValue placeholder={t("chart.range.placeholder")} />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="3m">{t("chart.range.threeMonths")}</SelectItem>
              <SelectItem value="30d">{t("chart.range.thirtyDays")}</SelectItem>
              <SelectItem value="7d">{t("chart.range.sevenDays")}</SelectItem>
              <SelectItem value="1d">{t("chart.range.today")}</SelectItem>
              <SelectItem value="1h">{t("chart.range.oneHour")}</SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {showSkeleton ? (
          <Skeleton className="h-62.5 w-full rounded-lg" />
        ) : !cachedData || cachedData.length === 0 ? (
          <div className="h-62.5 flex items-center justify-center border border-dashed rounded-lg text-muted-foreground text-sm">
            {t("chart.empty")}
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-62.5 w-full"
          >
            <AreaChart data={cachedData}>
              <defs>
                <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-total)"
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-total)"
                    stopOpacity={0.05}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                opacity={0.4}
              />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={formatXAxisLabel}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={formatXAxisLabel}
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="total"
                type="linear"
                fill="url(#fillTotal)"
                stroke="var(--color-total)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
