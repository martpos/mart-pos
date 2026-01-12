"use client";

import { useEffect } from "react";
import { useOnboardingTracker } from "./use-onboarding-tracker";

export function useOnboardingStep(step: string) {
  const { trackStep, loading } = useOnboardingTracker();

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      return;
    }

    trackStep(step, "started");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completeStep = () => {
    if (process.env.NODE_ENV === "development") {
      return;
    }

    trackStep(step, "completed");
  };

  return {
    completeStep,
    loading,
  };
}
