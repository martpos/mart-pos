import type { FiscalProviderAdapter } from "@/lib/fiscal/provider-adapter";
import type { FiscalProvider } from "@/lib/fiscal/types";
import { factusAdapter } from "./factus-adapter";

const providerAdapters: Record<FiscalProvider, FiscalProviderAdapter> = {
  factus: factusAdapter,
  siigo: factusAdapter,
  alegra: factusAdapter,
  custom: factusAdapter,
};

export function getFiscalProviderAdapter(
  provider: FiscalProvider = "factus",
): FiscalProviderAdapter {
  return providerAdapters[provider] ?? factusAdapter;
}
