"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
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
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { useTranslation } from "react-i18next";

export function ChartAreaInteractive() {
  const { t, i18n } = useTranslation("app-store-dashboard");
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
  const displayData = React.useMemo(() => {
    if (!cachedData?.length) return cachedData ?? undefined;

    const extractTimeParts = (rawValue: string) => {
      const match = rawValue.match(/(\d{2}):(\d{2})/);
      if (match) {
        return {
          hour: match[1],
          minute: match[2],
        };
      }

      const parsedDate = new Date(rawValue);
      if (Number.isNaN(parsedDate.getTime())) {
        return null;
      }

      return {
        hour: String(parsedDate.getHours()).padStart(2, "0"),
        minute: String(parsedDate.getMinutes()).padStart(2, "0"),
      };
    };

    if (timeRange === "1d") {
      const hourlyMap = new Map<string, number>();

      for (const entry of cachedData) {
        const rawValue = String(entry.date ?? "");
        const parts = extractTimeParts(rawValue);
        if (!parts) continue;
        const label = `${parts.hour}:00`;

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
        const rawValue = String(entry.date ?? "");
        const parts = extractTimeParts(rawValue);
        if (!parts) continue;
        const label = `${parts.hour}:${parts.minute}`;
        parsedMinutes.push(Number(parts.hour) * 60 + Number(parts.minute));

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

    const normalizedEntries = cachedData
      .map((entry) => {
        const date = new Date(entry.date);
        if (Number.isNaN(date.getTime())) return null;
        return { date, total: Number(entry.total) || 0 };
      })
      .filter((entry): entry is { date: Date; total: number } => !!entry)
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    if (!normalizedEntries.length) return cachedData ?? undefined;

    const makeKey = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hour = String(date.getHours()).padStart(2, "0");
      const minute = String(date.getMinutes()).padStart(2, "0");

      if (timeRange === "3m") return `${year}-${month}`;
      if (timeRange === "30d" || timeRange === "7d")
        return `${year}-${month}-${day}`;
      if (timeRange === "1d") return `${year}-${month}-${day} ${hour}:00`;
      return `${year}-${month}-${day} ${hour}:${minute}`;
    };

    const aggregatedMap = new Map<string, number>();
    for (const entry of normalizedEntries) {
      const bucketDate = new Date(entry.date);
      if (timeRange === "3m") {
        bucketDate.setDate(1);
        bucketDate.setHours(0, 0, 0, 0);
      } else if (timeRange === "30d" || timeRange === "7d") {
        bucketDate.setHours(0, 0, 0, 0);
      } else if (timeRange === "1d") {
        bucketDate.setMinutes(0, 0, 0);
      } else if (timeRange === "1h") {
        bucketDate.setSeconds(0, 0);
      }

      const key = makeKey(bucketDate);
      aggregatedMap.set(key, (aggregatedMap.get(key) ?? 0) + entry.total);
    }

    const buildRange = (
      count: number,
      step: (date: Date, index: number) => Date,
      normalize: (date: Date) => void,
    ) => {
      const endDate = new Date();
      normalize(endDate);
      const startDate = step(new Date(endDate), -(count - 1));

      return Array.from({ length: count }, (_, index) => {
        const currentDate = step(new Date(startDate), index);
        normalize(currentDate);
        const key = makeKey(currentDate);
        return {
          date: key,
          total: aggregatedMap.get(key) ?? 0,
        };
      });
    };

    if (timeRange === "3m") {
      return buildRange(
        3,
        (date, index) => {
          date.setMonth(date.getMonth() + index);
          return date;
        },
        (date) => {
          date.setDate(1);
          date.setHours(0, 0, 0, 0);
        },
      );
    }

    if (timeRange === "30d" || timeRange === "7d") {
      return buildRange(
        timeRange === "30d" ? 30 : 7,
        (date, index) => {
          date.setDate(date.getDate() + index);
          return date;
        },
        (date) => {
          date.setHours(0, 0, 0, 0);
        },
      );
    }

    return cachedData ?? undefined;
  }, [cachedData, timeRange]);

  const [isLoading, setIsLoading] = React.useState(!cachedData);

  React.useEffect(() => {
    let active = true;

    async function fetchData() {
      if (!_hasHydrated || !isLoaded || !activeStore?.id) return;

      if (!cachedData) setIsLoading(true);

      try {
        const result = await getDashboardMetris(
          activeStore.id,
          environment,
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

  const formatXAxisLabel = (value: string) => {
    if (!value) return "";
    const locale =
      i18n.resolvedLanguage === "en"
        ? "en-US"
        : i18n.resolvedLanguage === "pt"
          ? "pt-BR"
          : i18n.resolvedLanguage === "fr"
            ? "fr-FR"
            : "es-CO";

    if (timeRange === "3m") {
      const date = new Date(`${value}-01T00:00:00`);
      if (Number.isNaN(date.getTime())) return value;
      return date.toLocaleDateString(locale, { month: "short" });
    }

    if (timeRange === "30d" || timeRange === "7d") {
      const date = new Date(`${value}T00:00:00`);
      if (Number.isNaN(date.getTime())) return value;
      return date.toLocaleDateString(locale, {
        month: "short",
        day: "numeric",
      });
    }

    if (timeRange === "1d") {
      const [hours = "00"] = value.split(":");
      const numericHours = Number(hours);
      const normalizedHour = numericHours % 12 || 12;
      const meridiem = numericHours < 12 ? "AM" : "PM";
      return `${normalizedHour} ${meridiem}`;
    }

    if (timeRange === "1h") {
      const [hours = "00", minutes = "00"] = value.split(":");
      const numericHours = Number(hours);
      const normalizedHour = numericHours % 12 || 12;
      const meridiem = numericHours < 12 ? "AM" : "PM";
      return `${normalizedHour}:${minutes} ${meridiem}`;
    }

    return value;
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

  const showSkeleton = (isLoading && !cachedData) || !isLoaded || !_hasHydrated;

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
