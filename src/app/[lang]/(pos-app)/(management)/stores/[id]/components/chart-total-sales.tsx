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
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "react-i18next";

export const description = "Interactive bar chart powered by Supabase RPC";

const chartConfig = {
  total: {
    label: "Total Sales",
    color: "var(--bg-blue-500)",
  },
} satisfies ChartConfig;

interface ChartData {
  period: string;
  total: number;
}

export function ChartBarInteractive({ storeId }: { storeId: string }) {
  const supabase = createClient();
  const isMobile = useIsMobile();
  const { t } = useTranslation("store");

  const [timeRange, setTimeRange] = React.useState("3m");
  const [chartData, setChartData] = React.useState<ChartData[]>([]);
  const [loading, setLoading] = React.useState(true);

  // 🧭 Fetch sales trend from RPC
  const fetchSalesData = React.useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase.rpc("get_sales_trend", {
      p_store_id: storeId,
      p_range: timeRange,
    });

    if (error) {
      console.log("Error loading sales trend:", error);
      setChartData([]);
    } else {
      const formatted = (data ?? []).map((row: any) => ({
        period: row.period,
        total: Number(row.total_sales) || 0,
      }));
      setChartData(formatted);
    }

    setLoading(false);
  }, [storeId, timeRange, supabase]);

  React.useEffect(() => {
    fetchSalesData();
  }, [fetchSalesData]);

  React.useEffect(() => {
    if (isMobile) setTimeRange("7d");
  }, [isMobile]);

  const formatXAxisLabel = (value: string) => {
    if (["1h"].includes(timeRange)) return value;
    if (["1d"].includes(timeRange)) {
      const date = new Date(value);
      return date.toLocaleTimeString(undefined, {
        hour: "numeric",
        hour12: true,
      });
    }
    const date = new Date(value);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  // 🔹 Usamos traducciones del JSON
  const chartTitleMap: Record<string, string> = {
    "3m": t("chart.title.3m"),
    "30d": t("chart.title.30d"),
    "7d": t("chart.title.7d"),
    "1d": t("chart.title.1d"),
    "1h": t("chart.title.1h"),
  };

  const rangeLabels: Record<string, string> = {
    "3m": t("chart.ranges.3m"),
    "30d": t("chart.ranges.30d"),
    "7d": t("chart.ranges.7d"),
    "1d": t("chart.ranges.1d"),
    "1h": t("chart.ranges.1h"),
  };

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>{chartTitleMap[timeRange]}</CardTitle>
        <CardDescription>{t("chart.description")}</CardDescription>

        <CardAction>
          {/* 🧭 Toggle buttons for desktop */}
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={setTimeRange}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
          >
            <ToggleGroupItem value="3m">3M</ToggleGroupItem>
            <ToggleGroupItem value="30d">30D</ToggleGroupItem>
            <ToggleGroupItem value="7d">7D</ToggleGroupItem>
            <ToggleGroupItem value="1d">1D</ToggleGroupItem>
            <ToggleGroupItem value="1h">1H</ToggleGroupItem>
          </ToggleGroup>

          {/* 📱 Dropdown for mobile */}
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="flex w-40 @[767px]/card:hidden"
              size="sm"
              aria-label={t("chart.select_range")}
            >
              <SelectValue placeholder={t("chart.ranges.3m")} />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="3m" className="rounded-lg">
                {rangeLabels["3m"]}
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                {rangeLabels["30d"]}
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                {rangeLabels["7d"]}
              </SelectItem>
              <SelectItem value="1d" className="rounded-lg">
                {rangeLabels["1d"]}
              </SelectItem>
              <SelectItem value="1h" className="rounded-lg">
                {rangeLabels["1h"]}
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>

      {/* 📊 Chart content */}
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {loading ? (
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            {t("chart.loading")}
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            {t("chart.empty")}
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <BarChart data={chartData} barSize={isMobile ? 16 : 22}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="period"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={formatXAxisLabel}
              />
              <ChartTooltip
                cursor={{ fill: "rgba(0,0,0,0.05)" }}
                defaultIndex={isMobile ? -1 : 10}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => value}
                    indicator="line"
                  />
                }
              />
              <Bar
                dataKey="total"
                radius={[6, 6, 0, 0]}
                fill="var(--color-total)"
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
