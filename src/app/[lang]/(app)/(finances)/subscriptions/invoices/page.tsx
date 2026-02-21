"use client";

import {
  InvoiceHistory,
  type InvoiceItem,
} from "@/components/billingsdk/invoice-history";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { CurrentPlanCard } from "../_components/current-plan-card";
import { useUserBusinessStatus } from "@/pos/hooks/use-user-business-status";
import { getStripeInvoicesAction } from "@/server-actions/billing-rpc";

export default function InvoiceHistoryDemo() {
  const employeeId = useUserBusinessStatus((state) => state.employee_id);
  const isLoaded = useUserBusinessStatus((state) => state.isLoaded);
  const hasHydrated = useUserBusinessStatus((state) => state._hasHydrated);
  const fetchStatus = useUserBusinessStatus((state) => state.fetchStatus);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const enabled = hasHydrated && isLoaded && !!employeeId;

  const { data, error } = useQuery({
    queryKey: ["billing", "stripe-invoices", employeeId],
    enabled,
    queryFn: async () => {
      const result = await getStripeInvoicesAction(employeeId!);
      if (result.error) throw new Error(result.error);
      return result.data;
    },
    staleTime: 60 * 1000,
  });

  const invoices: InvoiceItem[] = data ?? [];

  return (
    <div className="p-4">
      <CurrentPlanCard />
      {error ? (
        <div className="text-sm text-red-600 mb-4">
          {error instanceof Error
            ? error.message
            : "No se pudieron cargar las facturas"}
        </div>
      ) : null}
      <InvoiceHistory invoices={invoices} />
    </div>
  );
}
