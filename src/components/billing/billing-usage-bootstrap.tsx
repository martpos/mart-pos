"use client";

import { useBillingUsageQuery } from "@/hooks/use-billing-data";
import { useUserBusinessStatus } from "@/pos/hooks/use-user-business-status";
import { useEffect } from "react";

export function BillingUsageBootstrap() {
  const employeeId = useUserBusinessStatus((state) => state.employee_id);
  const isLoaded = useUserBusinessStatus((state) => state.isLoaded);
  const hasHydrated = useUserBusinessStatus((state) => state._hasHydrated);
  const fetchStatus = useUserBusinessStatus((state) => state.fetchStatus);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useBillingUsageQuery(employeeId, {
    enabled: hasHydrated && isLoaded && !!employeeId,
    refetchOnMount: "always",
  });

  return null;
}
