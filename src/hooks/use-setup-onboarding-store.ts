"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type SetupOnboardingState = {
  step: number;
  storeName: string;
  employeeName: string;
  city: string;
  storeType: string;
  employeeCount: string;
  usesPosSystem: boolean;
  previousPosName: string;
  setStep: (step: number) => void;
  setStoreName: (value: string) => void;
  setEmployeeName: (value: string) => void;
  setCity: (value: string) => void;
  setStoreType: (value: string) => void;
  setEmployeeCount: (value: string) => void;
  setUsesPosSystem: (value: boolean) => void;
  setPreviousPosName: (value: string) => void;
  reset: () => void;
};

const initialState = {
  step: 1,
  storeName: "",
  employeeName: "",
  city: "",
  storeType: "",
  employeeCount: "",
  usesPosSystem: false,
  previousPosName: "",
};

export const useSetupOnboardingStore = create<SetupOnboardingState>()(
  persist(
    (set) => ({
      ...initialState,
      setStep: (step) => set({ step }),
      setStoreName: (storeName) => set({ storeName }),
      setEmployeeName: (employeeName) => set({ employeeName }),
      setCity: (city) => set({ city }),
      setStoreType: (storeType) => set({ storeType }),
      setEmployeeCount: (employeeCount) => set({ employeeCount }),
      setUsesPosSystem: (usesPosSystem) => set({ usesPosSystem }),
      setPreviousPosName: (previousPosName) => set({ previousPosName }),
      reset: () => set(initialState),
    }),
    {
      name: "setup-onboarding-draft",
      partialize: (state) => ({
        step: state.step,
        storeName: state.storeName,
        employeeName: state.employeeName,
        city: state.city,
        storeType: state.storeType,
        employeeCount: state.employeeCount,
        usesPosSystem: state.usesPosSystem,
        previousPosName: state.previousPosName,
      }),
    },
  ),
);

