"use client";

import { useBillingUsageQuery } from "@features/billing";
import { useUserBusinessStatus } from "@features/stores";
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
