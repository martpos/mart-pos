"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBillingUsageQuery } from "@/hooks/use-billing-data";
import { useUserBusinessStatus } from "@/hooks/pos/use-user-business-status";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

function SubscriptionUsageSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-7 w-40" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between border-b pb-2"
            >
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function SubscriptionUsageContent() {
  const { t } = useTranslation("app-subscriptions");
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

  if (!enabled || usageLoading) {
    return <SubscriptionUsageSkeleton />;
  }

  if (usageError || !usageData) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-muted-foreground">
          {usageError?.message || t("usage.errors.loadFailed")}
        </CardContent>
      </Card>
    );
  }

  const rows = [
    {
      key: "stores",
      name: t("usage.rows.stores"),
      used: usageData.usage.stores,
      limit: usageData.limits.stores ?? null,
      over: usageData.overages.stores,
    },
    {
      key: "registers",
      name: t("usage.rows.registers"),
      used: usageData.usage.registers,
      limit: usageData.limits.registers ?? null,
      over: usageData.overages.registers,
    },
    {
      key: "employees",
      name: t("usage.rows.employees"),
      used: usageData.usage.employees,
      limit: usageData.limits.employees ?? null,
      over: usageData.overages.employees,
    },
    {
      key: "customers",
      name: t("usage.rows.customers"),
      used: usageData.usage.customers,
      limit: usageData.limits.customers ?? usageData.limits.max_customers ?? null,
      over: usageData.overages.customers,
    },
    {
      key: "categories",
      name: t("usage.rows.categories"),
      used: usageData.usage.categories ?? 0,
      limit: usageData.limits.categories ?? null,
      over: usageData.overages.categories,
    },
    {
      key: "products",
      name: t("usage.rows.products"),
      used: usageData.usage.products ?? 0,
      limit: usageData.limits.products ?? null,
      over: usageData.overages.products,
    },
    {
      key: "sales_per_month",
      name: t("usage.rows.salesPerMonth"),
      used: usageData.usage.sales_per_month,
      limit: usageData.limits.sales_per_month ?? null,
      over: usageData.overages.sales_per_month,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("usage.title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.key}
              className="flex items-center justify-between border-b pb-2 text-sm"
            >
              <span className="text-muted-foreground">{row.name}</span>
              <span className={row.over ? "font-semibold text-destructive" : "font-medium"}>
                {row.used.toLocaleString()} / {row.limit === null
                  ? t("usage.unlimited")
                  : row.limit.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
