"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";
import { getEmployeeSalesComparison } from "./get-employee-sales-comparison";
import { getLowStockProducts } from "./get-low-stock-products";
import { getTopSellingProducts } from "./get-top-selling-products";

function toNumber(value: unknown) {
  const numeric =
    typeof value === "number" ? value : Number(String(value ?? 0));
  return Number.isFinite(numeric) ? numeric : 0;
}

export const getDashboardSummary = cache(
  async (
    store_id: string,
    environment: "sandbox" | "production",
    employee_id?: string | null,
  ) => {
    if (!store_id || !environment || !employee_id) {
      return {
        error: {
          code: "BAD_REQUEST",
          details: "",
          hint: "",
          message:
            "BAD_REQUEST: p_store_id, p_environment and p_employee_id are required.",
        },
        data: null,
      };
    }

    const supabase = await createServer();

    const [{ data, error }, topSelling, lowStock, employeeComparison] =
      await Promise.all([
        supabase.rpc("get_monthly_sales_comparison", {
          p_store_id: store_id,
          p_environment: environment,
          p_employee_id: employee_id,
        }),
        getTopSellingProducts(store_id, environment, employee_id, "30d", 10),
        getLowStockProducts(store_id, environment, employee_id, 10),
        getEmployeeSalesComparison(store_id, environment, employee_id, "30d"),
      ]);

    if (error) {
      return {
        error,
        data: null,
      };
    }

    const summary = (data || {}) as Record<string, any>;
    const topProduct = topSelling.data?.[0] ?? null;

    return {
      error: null,
      data: {
        ...summary,
        best_selling_product: {
          ...(summary.best_selling_product ?? {}),
          name:
            topProduct?.product_name ??
            summary.best_selling_product?.name ??
            null,
          sku:
            topProduct?.sku ??
            summary.best_selling_product?.sku ??
            null,
          quantity:
            toNumber(topProduct?.total_qty) ||
            toNumber(summary.best_selling_product?.quantity),
          revenue:
            toNumber(topProduct?.total_revenue) ||
            toNumber(summary.best_selling_product?.revenue),
          rank: topProduct?.rank ?? 1,
        },
        top_selling_products: topSelling.error ? [] : (topSelling.data ?? []),
        low_stock_products: lowStock.error ? [] : (lowStock.data ?? []),
        employee_sales_comparison: employeeComparison.error
          ? []
          : (employeeComparison.data ?? []),
      },
    };
  },
);
