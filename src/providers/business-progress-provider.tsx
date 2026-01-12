"use client";

import * as React from "react";
import { useRefreshStore } from "@/hooks/use-refresh";
import { useProgressStore } from "@/hooks/use-progress-store";

interface ProgressProviderProps {
  children: React.ReactNode;
}

export const ProgressProvider = ({ children }: ProgressProviderProps) => {
  const fetchProgress = useProgressStore((state) => state.fetchProgress);
  const refreshKey = useRefreshStore((state) => state.refreshKey);

  React.useEffect(() => {
    fetchProgress();
  }, [fetchProgress, refreshKey]);

  return <>{children}</>;
};
