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
import { useStore } from "@/pos/hooks/use-stores";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardMetris } from "@/pos/actions/dashboard";
import { useDashboard } from "@/pos/hooks/use-dashboard";
import { usePOSSession } from "@/pos/hooks/use-pos-session";

const chartConfig = {
  total: {
    label: "Sold",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function ChartAreaInteractive() {
  const isMobile = useIsMobile();
  const { activeStore, isLoaded, _hasHydrated, fetchStores } = useStore();
  const { currentEmployee } = usePOSSession();
  const { trends, setTrend } = useDashboard();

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
          console.error("Error fetching trend metrics:", error);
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
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  const showSkeleton = (isLoading && !cachedData) || !isLoaded || !_hasHydrated;

  return (
    <Card className="@container/card shadow-none">
      <CardHeader>
        <CardTitle>Tendencia de Ventas</CardTitle>
        <CardDescription>
          Ingresos totales por periodo seleccionado.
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
              <SelectValue placeholder="Rango" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="3m">3 Meses</SelectItem>
              <SelectItem value="30d">30 Días</SelectItem>
              <SelectItem value="7d">7 Días</SelectItem>
              <SelectItem value="1d">Hoy</SelectItem>
              <SelectItem value="1h">1 Hora</SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {showSkeleton ? (
          <Skeleton className="h-62.5 w-full rounded-lg" />
        ) : !cachedData || cachedData.length === 0 ? (
          <div className="h-62.5 flex items-center justify-center border border-dashed rounded-lg text-muted-foreground text-sm">
            Sin datos para este periodo.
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
