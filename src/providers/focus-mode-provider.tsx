"use client";

import { createContext, useContext } from "react";

type FocusModeContextValue = {
  enabled: boolean;
};

const FocusModeContext = createContext<FocusModeContextValue>({
  enabled: false,
});

export function FocusModeProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <FocusModeContext.Provider value={{ enabled }}>
      {children}
    </FocusModeContext.Provider>
  );
}

export function useFocusMode() {
  return useContext(FocusModeContext);
}
