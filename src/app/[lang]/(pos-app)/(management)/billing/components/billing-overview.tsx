"use server";

import { getPlans } from "@/lib/getPlans";
import { createServer } from "@/lib/supabase/server";
import { AlertCircle } from "lucide-react";
import { getPlanUsage } from "../actions";
import { UsageCircle } from "./usage-circle";

export default async function BillingOverview() {
  const supabase = await createServer();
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
        <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-sm">Error</p>
          <p className="text-sm opacity-90">{error.message}</p>
        </div>
      </div>
    );
  }

  const planLimits = getPlans().find((p) => p.name === plan.plan_name);

  if (usageError) {
    return (
      <div className="bg-warning/10 border border-warning/20 text-foreground p-4 rounded-md flex items-start gap-3">
        <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-warning" />
        <div>
          <p className="font-semibold text-sm">Unable to load usage data</p>
          <p className="text-sm text-muted-foreground">{usageError}</p>
        </div>
      </div>
    );
  }

  if (!usage) {
    return (
      <p className="text-muted-foreground text-sm">
        No usage information available.
      </p>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className=" rounded-md">
        <div className="flex items-center gap-2 mb-6">
          <h3 className="text-lg font-semibold tracking-tight">Uso del plan</h3>
        </div>

        <p className="text-sm text-muted-foreground mb-6">
          Monitorea el uso de tus recursos y límites del plan actual.
        </p>

        <div className="grid gap-6">
          {[
            {
              label: "Tiendas",
              used: usage.stores,
              limit: planLimits?.max_stores,
            },
            {
              label: "Cajas registradoras",
              used: usage.cashRegisters,
              limit: planLimits?.max_cash_registers,
            },
            {
              label: "Empleados",
              used: usage.employees,
              limit: planLimits?.max_employees,
            },
            {
              label: "Categorías",
              used: usage.categories,
              limit: planLimits?.max_categories,
            },
            {
              label: "Productos",
              used: usage.products,
              limit: planLimits?.max_products,
            },
            {
              label: "Movimientos de stock",
              used: usage.stockMovements,
              limit: planLimits?.max_stock_movements,
            },
            {
              label: "Ventas mensuales",
              used: usage.monthlySales,
              limit: planLimits?.max_sales_per_month,
            },
          ].map(({ label, used, limit }) => {
            return (
              <div key={label} className="space-y-2 border-b last:border-b-0">
                <div className="flex pb-2 items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {used.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">/</span>
                    <span className="text-xs font-medium">
                      {limit === null ? "∞" : limit?.toLocaleString()}
                    </span>
                    <UsageCircle used={used} limit={limit!} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
