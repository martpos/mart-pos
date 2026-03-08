"use client";

import { getPosFocusModeValue, setPosFocusModeValue } from "@/lib/pos/pos-focus-mode";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

type FocusModeContextValue = {
  enabled: boolean;
  isHydrated: boolean;
  setEnabled: (enabled: boolean) => Promise<void>;
  toggleEnabled: () => Promise<boolean>;
};

const FocusModeContext = createContext<FocusModeContextValue>({
  enabled: false,
  isHydrated: false,
  setEnabled: async () => {},
  toggleEnabled: async () => false,
});

export function FocusModeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [enabled, setEnabledState] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    void (async () => {
      const stored = await getPosFocusModeValue();
      if (!mounted) return;
      setEnabledState(stored);
      setIsHydrated(true);
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const setEnabled = useCallback(async (nextEnabled: boolean) => {
    setEnabledState(nextEnabled);
    await setPosFocusModeValue(nextEnabled);
  }, []);

  const toggleEnabled = useCallback(async () => {
    const nextEnabled = !enabled;
    setEnabledState(nextEnabled);
    await setPosFocusModeValue(nextEnabled);
    return nextEnabled;
  }, [enabled]);

  return (
    <FocusModeContext.Provider
      value={{ enabled, isHydrated, setEnabled, toggleEnabled }}
    >
      {children}
    </FocusModeContext.Provider>
  );
}

export function useFocusMode() {
  return useContext(FocusModeContext);
}
