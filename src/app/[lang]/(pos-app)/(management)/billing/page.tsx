"use server";

import { getPlans } from "@/lib/getPlans";
import { createServer } from "@/lib/supabase/server";
import { IconAlertCircle } from "@tabler/icons-react";
import initTranslations from "@/i18n";
import { getPlanUsage } from "./actions";
import { UsageCircle } from "./components/usage-circle";

export default async function BillingOverviewPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const supabase = await createServer();
  const { t } = await initTranslations(lang, ["billing-overview"]);

  const { data: plan, error } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  const { data: usage, error: usageError } = await getPlanUsage();

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 text-destructive-foreground p-4 rounded-md flex items-start gap-3">
        <IconAlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-sm">{t("errors.general.title")}</p>
          <p className="text-sm opacity-90">
            {error.message || t("errors.general.message")}
          </p>
        </div>
      </div>
    );
  }

  const planLimits = getPlans().find((p) => p.name === plan.plan_name);

  if (usageError) {
    return (
      <div className="bg-warning/10 border border-warning/20 text-foreground p-4 rounded-md flex items-start gap-3">
        <IconAlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-warning" />
        <div>
          <p className="font-semibold text-sm">
            {t("errors.usage_load.title")}
          </p>
          <p className="text-sm text-muted-foreground">
            {usageError || t("errors.usage_load.message")}
          </p>
        </div>
      </div>
    );
  }

  if (!usage) {
    return (
      <p className="text-muted-foreground text-sm">{t("errors.no_usage")}</p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-md">
        <div className="flex items-center gap-2 mb-6">
          <h3 className="text-lg font-semibold tracking-tight">{t("title")}</h3>
        </div>

        <p className="text-sm text-muted-foreground mb-6">{t("description")}</p>

        <div className="grid gap-6">
          {[
            {
              label: t("labels.stores"),
              used: usage.stores,
              limit: planLimits?.max_stores,
            },
            {
              label: t("labels.cash_registers"),
              used: usage.cashRegisters,
              limit: planLimits?.max_cash_registers,
            },
            {
              label: t("labels.employees"),
              used: usage.employees,
              limit: planLimits?.max_employees,
            },
            {
              label: t("labels.categories"),
              used: usage.categories,
              limit: planLimits?.max_categories,
            },
            {
              label: t("labels.products"),
              used: usage.products,
              limit: planLimits?.max_products,
            },
            {
              label: t("labels.stock_movements"),
              used: usage.stockMovements,
              limit: planLimits?.max_stock_movements,
            },
            {
              label: t("labels.monthly_sales"),
              used: usage.monthlySales,
              limit: planLimits?.max_sales_per_month,
            },
          ].map(({ label, used, limit }) => (
            <div key={label} className="space-y-2 border-b last:border-b-0">
              <div className="flex pb-2 items-center justify-between text-sm">
                <span className="font-medium text-foreground">{label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {used.toLocaleString()}
                  </span>
                  <span className="text-muted-foreground">
                    {t("limits.of")}
                  </span>
                  <span className="text-xs font-medium">
                    {limit === null
                      ? t("limits.unlimited")
                      : limit?.toLocaleString()}
                  </span>
                  <UsageCircle used={used} limit={limit!} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
