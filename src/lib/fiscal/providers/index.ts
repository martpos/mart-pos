import type { FiscalProviderAdapter } from "@/lib/fiscal/provider-adapter";
import type { FiscalProvider } from "@/lib/fiscal/types";
import { factusAdapter } from "@/lib/fiscal/countries/co/providers/factus-adapter";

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
