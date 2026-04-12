"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { useIsMobile } from "@shared/hooks";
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
import {
  useStore,
  useActiveStoreEnvironment,
  useStoreDateFormatter,
} from "@features/stores";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardMetris, useDashboard } from "@features/dashboard";
import { usePOSSession } from "@features/pos";
import { useTranslation } from "react-i18next";

function getCurrentStoreDayKey(timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function shiftMonthKey(monthKey: string, offset: number) {
  const match = monthKey.match(/^(\d{4})-(\d{2})$/);
  if (!match) return monthKey;

  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, 1, 12, 0, 0, 0),
  );
  date.setUTCMonth(date.getUTCMonth() + offset);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function shiftDayKey(dayKey: string, offset: number) {
  const match = dayKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return dayKey;

  const date = new Date(
    Date.UTC(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      12,
      0,
      0,
      0,
    ),
  );
  date.setUTCDate(date.getUTCDate() + offset);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function ChartAreaInteractive() {
  const { t } = useTranslation("app-store-dashboard");
  const { formatDateOnly } = useStoreDateFormatter();
  const isMobile = useIsMobile();
  const { activeStore, isLoaded, _hasHydrated, fetchStores } = useStore();
  const { environment } = useActiveStoreEnvironment(activeStore?.id);
  const { currentEmployee } = usePOSSession();
  const { trends, setTrend } = useDashboard();
  const chartConfig = {
    total: {
      label: t("chart.config.sold"),
      color: "var(--chart-1)",
    },
  } satisfies ChartConfig;

  const [timeRange, setTimeRange] = React.useState("3m");

  const trendKey = activeStore?.id
    ? `${activeStore.id}:${environment}-${timeRange}`
    : null;
  const cachedData = trendKey ? trends[trendKey] : null;
  const activeStoreTimeZone = activeStore?.timezone ?? "UTC";
  const displayData = React.useMemo(() => {
    if (!cachedData?.length) return cachedData ?? undefined;

    if (timeRange === "1d") {
      const hourlyMap = new Map<string, number>();

      for (const entry of cachedData) {
        const label = String(entry.date ?? "");
        if (!label) continue;

        hourlyMap.set(
          label,
          (hourlyMap.get(label) ?? 0) + (Number(entry.total) || 0),
        );
      }

      return Array.from({ length: 24 }, (_, hour) => {
        const label = `${String(hour).padStart(2, "0")}:00`;
        return {
          date: label,
          total: hourlyMap.get(label) ?? 0,
        };
      });
    }

    if (timeRange === "1h") {
      const minuteMap = new Map<string, number>();
      const parsedMinutes: number[] = [];

      for (const entry of cachedData) {
        const label = String(entry.date ?? "");
        const match = label.match(/^(\d{2}):(\d{2})$/);
        if (!match) continue;
        parsedMinutes.push(Number(match[1]) * 60 + Number(match[2]));

        minuteMap.set(
          label,
          (minuteMap.get(label) ?? 0) + (Number(entry.total) || 0),
        );
      }

      if (!parsedMinutes.length) return cachedData ?? undefined;

      const endMinuteIndex = Math.max(...parsedMinutes);
      const startMinuteIndex = endMinuteIndex - 59;

      return Array.from({ length: 60 }, (_, index) => {
        const minuteIndex = ((startMinuteIndex + index) % 1440 + 1440) % 1440;
        const hour = Math.floor(minuteIndex / 60);
        const minute = minuteIndex % 60;
        const label = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

        return {
          date: label,
          total: minuteMap.get(label) ?? 0,
        };
      });
    }

    const aggregatedMap = new Map<string, number>();
    for (const entry of cachedData) {
      const rawValue = String(entry.date ?? "");
      const total = Number(entry.total) || 0;
      if (!rawValue) continue;
      aggregatedMap.set(rawValue, (aggregatedMap.get(rawValue) ?? 0) + total);
    }

    const currentDayKey = getCurrentStoreDayKey(activeStoreTimeZone);
    const currentMonthKey = currentDayKey.slice(0, 7);

    if (timeRange === "3m") {
      return Array.from({ length: 3 }, (_, index) => {
        const key = shiftMonthKey(currentMonthKey, -(2 - index));
        return {
          date: key,
          total: aggregatedMap.get(key) ?? 0,
        };
      });
    }

    if (timeRange === "30d" || timeRange === "7d") {
      const count = timeRange === "30d" ? 30 : 7;
      return Array.from({ length: count }, (_, index) => {
        const key = shiftDayKey(currentDayKey, -(count - 1 - index));
        return {
          date: key,
          total: aggregatedMap.get(key) ?? 0,
        };
      });
    }

    return cachedData ?? undefined;
  }, [activeStoreTimeZone, cachedData, timeRange]);

  const [isLoading, setIsLoading] = React.useState(!cachedData);

  React.useEffect(() => {
    let active = true;

    async function fetchData() {
      if (
        !_hasHydrated ||
        !isLoaded ||
        !activeStore?.id ||
        !currentEmployee?.id
      )
        return;

      if (!cachedData) setIsLoading(true);

      try {
        const result = await getDashboardMetris(
          activeStore.id,
          environment,
          timeRange,
          currentEmployee.id,
        );
        if (!active) return;

        if (result.error) {
          if (
            result.error.message === "ACCESS_DENIED_NOT_IN_STORE" ||
            result.error.message === "ACCESS_DENIED_INSUFFICIENT_AUTH_ROLE"
          ) {
            await fetchStores(true);
          }
          return;
        }

        const formatted = (result.data ?? []).map((row: any) => ({
          date:
            timeRange === "3m"
              ? String(row.sale_local_date ?? "").slice(0, 7)
              : timeRange === "1d"
                ? `${String(row.sale_local_hour_key ?? "").slice(-2)}:00`
                : timeRange === "1h"
                  ? String(row.sale_local_minute_key ?? "").slice(-5)
                  : String(row.sale_local_date ?? ""),
          total: Number(row.total_sales) || 0,
        }));

        if (active) {
          setTrend(activeStore.id, environment, timeRange, formatted);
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
  }, [
    activeStore?.id,
    environment,
    currentEmployee?.id,
    timeRange,
    isLoaded,
    _hasHydrated,
  ]);

  React.useEffect(() => {
    if (isMobile) setTimeRange("7d");
  }, [isMobile]);

  const formatXAxisLabel = (value: React.ReactNode) => {
    const stringValue = String(value ?? "");
    if (!stringValue) return "";

    if (timeRange === "3m") {
      const date = new Date(`${stringValue}-01T12:00:00Z`);
      if (Number.isNaN(date.getTime())) return stringValue;
      return formatDateOnly(date, { month: "short" });
    }

    if (timeRange === "30d" || timeRange === "7d") {
      const date = new Date(`${stringValue}T12:00:00Z`);
      if (Number.isNaN(date.getTime())) return stringValue;
      return formatDateOnly(date, {
        month: "short",
        day: "numeric",
      });
    }

    if (timeRange === "1d") {
      const [hours = "00"] = stringValue.split(":");
      const numericHours = Number(hours);
      const normalizedHour = numericHours % 12 || 12;
      const meridiem = numericHours < 12 ? "AM" : "PM";
      return `${normalizedHour} ${meridiem}`;
    }

    if (timeRange === "1h") {
      const [hours = "00", minutes = "00"] = stringValue.split(":");
      const numericHours = Number(hours);
      const normalizedHour = numericHours % 12 || 12;
      const meridiem = numericHours < 12 ? "AM" : "PM";
      return `${normalizedHour}:${minutes} ${meridiem}`;
    }

    return stringValue;
  };

  const visibleTicks = React.useMemo(() => {
    if (!displayData?.length) return undefined;

    if (isMobile) {
      if (displayData.length <= 3) {
        return displayData.map((entry) => entry.date);
      }

      const middleIndex = Math.floor((displayData.length - 1) / 2);
      return [
        displayData[0]?.date,
        displayData[middleIndex]?.date,
        displayData[displayData.length - 1]?.date,
      ].filter(Boolean);
    }

    if (timeRange === "30d") {
      return displayData
        .filter(
          (_, index) => index % 5 === 0 || index === displayData.length - 1,
        )
        .map((entry) => entry.date);
    }

    if (timeRange === "1d") {
      return displayData
        .filter(
          (_, index) => index % 3 === 0 || index === displayData.length - 1,
        )
        .map((entry) => entry.date);
    }

    if (timeRange === "1h") {
      return displayData
        .filter(
          (_, index) => index % 15 === 0 || index === displayData.length - 1,
        )
        .map((entry) => entry.date);
    }

    return displayData.map((entry) => entry.date);
  }, [displayData, isMobile, timeRange]);

  const showSkeleton =
    (isLoading && !cachedData) ||
    !isLoaded ||
    !_hasHydrated ||
    !currentEmployee?.id;

  return (
    <Card className="@container/card shadow-none">
      <CardHeader>
        <CardTitle>{t("chart.title")}</CardTitle>
        <CardDescription>{t("chart.description")}</CardDescription>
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
            <BarChart
              data={displayData}
              barCategoryGap="18%"
              margin={{ top: 8, right: 8, left: 8, bottom: 20 }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                opacity={0.4}
              />
              <XAxis
                dataKey="date"
                ticks={visibleTicks}
                interval={0}
                padding={{ left: 20, right: 20 }}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={0}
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
              <Bar
                dataKey="total"
                fill="var(--color-total)"
                radius={[8, 8, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
