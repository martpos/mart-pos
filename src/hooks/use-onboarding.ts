import { create } from "zustand";
import { persist } from "zustand/middleware";

interface OnboardingState {
  welcomeShown: boolean;
  firstProductShown: boolean;
  secondProductShown: boolean;
  firstSaleShown: boolean;
  secondSaleShown: boolean;
  cashClosedShown: boolean;
  setModalShown: (
    modal: keyof Omit<OnboardingState, "setModalShown" | "resetOnboarding">,
    shown: boolean
  ) => void;
  resetOnboarding: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      welcomeShown: false,
      firstProductShown: false,
      secondProductShown: false,
      firstSaleShown: false,
      secondSaleShown: false,
      cashClosedShown: false,

      setModalShown: (modal, shown) =>
        set((state) => ({ ...state, [modal]: shown })),

      resetOnboarding: () =>
        set({
          welcomeShown: false,
          firstProductShown: false,
          secondProductShown: false,
          firstSaleShown: false,
          secondSaleShown: false,
          cashClosedShown: false,
        }),
    }),
    { name: "onboarding-store" }
  )
);
