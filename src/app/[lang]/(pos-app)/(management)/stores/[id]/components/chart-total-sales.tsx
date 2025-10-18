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
      console.error("Error loading sales trend:", error);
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

  // 🧠 Format X-Axis labels dynamically based on time range
  const formatXAxisLabel = (value: string) => {
    if (["1h"].includes(timeRange)) return value; // already HH:MM
    if (["1d"].includes(timeRange)) {
      const date = new Date(value);
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        hour12: true,
      });
    }
    const date = new Date(value);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // 🧠 Chart title based on range
  const chartTitleMap: Record<string, string> = {
    "3m": "Total Sales (Last 3 Months)",
    "30d": "Total Sales (Last 30 Days)",
    "7d": "Total Sales (Last 7 Days)",
    "1d": "Total Sales (Last 24 Hours)",
    "1h": "Total Sales (Last 60 Minutes)",
  };

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>{chartTitleMap[timeRange]}</CardTitle>
        <CardDescription>
          View total completed sales in different time intervals
        </CardDescription>
        <CardAction>
          {/* Toggle Group for desktop */}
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

          {/* Select for mobile */}
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="flex w-40 @[767px]/card:hidden"
              size="sm"
              aria-label="Select time range"
            >
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="3m" className="rounded-lg">
                Last 3 Months
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                Last 30 Days
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                Last 7 Days
              </SelectItem>
              <SelectItem value="1d" className="rounded-lg">
                Last 24 Hours
              </SelectItem>
              <SelectItem value="1h" className="rounded-lg">
                Last 60 Minutes
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {loading ? (
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            Loading sales data...
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            No sales data available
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
