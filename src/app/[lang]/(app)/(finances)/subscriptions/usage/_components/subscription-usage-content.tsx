"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBillingUsageQuery } from "@/hooks/use-billing-data";
import { useUserBusinessStatus } from "@/hooks/pos/use-user-business-status";
import { useEffect } from "react";

export function SubscriptionUsageContent() {
  const employeeId = useUserBusinessStatus((state) => state.employee_id);
  const isLoaded = useUserBusinessStatus((state) => state.isLoaded);
  const hasHydrated = useUserBusinessStatus((state) => state._hasHydrated);
  const fetchStatus = useUserBusinessStatus((state) => state.fetchStatus);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const enabled = hasHydrated && isLoaded && !!employeeId;

  const {
    data: usageData,
    isLoading: usageLoading,
    error: usageError,
  } = useBillingUsageQuery(employeeId, {
    enabled,
    refetchOnMount: "always",
  });

  if (usageLoading) {
    return <div className="h-40 rounded-xl border bg-card/40 animate-pulse" />;
  }

  if (usageError || !usageData) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-muted-foreground">
          {usageError?.message || "Unable to load usage data"}
        </CardContent>
      </Card>
    );
  }

  const rows = [
    {
      key: "stores",
      name: "Stores",
      used: usageData.usage.stores,
      limit: usageData.limits.stores ?? null,
      over: usageData.overages.stores,
    },
    {
      key: "registers",
      name: "Cash registers",
      used: usageData.usage.registers,
      limit: usageData.limits.registers ?? null,
      over: usageData.overages.registers,
    },
    {
      key: "employees",
      name: "Employees",
      used: usageData.usage.employees,
      limit: usageData.limits.employees ?? null,
      over: usageData.overages.employees,
    },
    {
      key: "customers",
      name: "Customers",
      used: usageData.usage.customers,
      limit: usageData.limits.customers ?? usageData.limits.max_customers ?? null,
      over: usageData.overages.customers,
    },
    {
      key: "categories",
      name: "Categories",
      used: usageData.usage.categories ?? 0,
      limit: usageData.limits.categories ?? null,
      over: usageData.overages.categories,
    },
    {
      key: "products",
      name: "Products",
      used: usageData.usage.products ?? 0,
      limit: usageData.limits.products ?? null,
      over: usageData.overages.products,
    },
    {
      key: "sales_per_month",
      name: "Monthly sales",
      used: usageData.usage.sales_per_month,
      limit: usageData.limits.sales_per_month ?? null,
      over: usageData.overages.sales_per_month,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Resource Consumption</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.key} className="flex items-center justify-between border-b pb-2 text-sm">
              <span className="text-muted-foreground">{row.name}</span>
              <span className={row.over ? "font-semibold text-destructive" : "font-medium"}>
                {row.used.toLocaleString()} / {row.limit === null ? "Unlimited" : row.limit.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
