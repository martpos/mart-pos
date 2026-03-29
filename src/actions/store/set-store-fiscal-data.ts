"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export type StoreFiscalProfile = {
  id?: string;
  store_id: string;
  provider?: string;
  country_code?: string;
  environment?: "sandbox" | "production";
  legal_name?: string | null;
  commercial_name?: string | null;
  tax_id?: string | null;
  country_fiscal_data?: Record<string, unknown> | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  enabled?: boolean;
  sandbox_enabled?: boolean;
  production_enabled?: boolean;
  settings?: Record<string, unknown> | null;
  exists?: boolean;
};

type FiscalProfileScope =
  | string
  | {
      storeId: string;
      environment?: "sandbox" | "production" | null;
      provider?: string | null;
    };

export async function getStoreFiscalProfileAction(
  input: FiscalProfileScope,
): Promise<{ error: PostgrestError | null; data: StoreFiscalProfile | null }> {
  const supabase = await createServer();
  const scope =
    typeof input === "string"
      ? { storeId: input, environment: "sandbox" as const, provider: "factus" }
      : {
          storeId: input.storeId,
          environment: input.environment ?? "sandbox",
          provider: input.provider ?? "factus",
        };
  try {
    const { data, error } = await supabase.rpc("get_store_fiscal_profile", {
      p_store_id: scope.storeId,
      p_environment: scope.environment,
      p_provider: scope.provider,
    });
    return { error, data: (data as StoreFiscalProfile | null) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
}

export const setStoreFiscalDataAction = async (params: {
  storeId: string;
  environment?: "sandbox" | "production" | null;
  provider?: string | null;
  countryCode?: string | null;
  legalName?: string | null;
  commercialName?: string | null;
  taxId?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  countryFiscalData?: Record<string, unknown> | null;
  enabled?: boolean | null;
  sandboxEnabled?: boolean | null;
  productionEnabled?: boolean | null;
  settings?: Record<string, unknown> | null;
}): Promise<{ error: PostgrestError | null; data: StoreFiscalProfile | null }> => {
  const supabase = await createServer();
  const provider = params.provider ?? "factus";

  try {
    const current = await getStoreFiscalProfileAction({
      storeId: params.storeId,
      environment: params.environment ?? "sandbox",
      provider,
    });
    if (current.error) return { error: current.error, data: null };

    const exists = current.data?.exists === true;
    if (!exists) {
      const { data, error } = await supabase.rpc("create_store_fiscal_profile", {
        p_store_id: params.storeId,
        p_environment: params.environment ?? "sandbox",
        p_provider: provider,
        p_country_code: params.countryCode ?? "CO",
        p_legal_name: params.legalName ?? null,
        p_tax_id: params.taxId ?? null,
        p_address: params.address ?? null,
        p_commercial_name: params.commercialName ?? null,
        p_email: params.email ?? null,
        p_phone: params.phone ?? null,
        p_country_fiscal_data: params.countryFiscalData ?? {},
        p_enabled: params.enabled ?? true,
        p_sandbox_enabled: params.sandboxEnabled ?? true,
        p_production_enabled: params.productionEnabled ?? false,
        p_settings: params.settings ?? {},
      });

      return { error, data: (data as StoreFiscalProfile | null) ?? null };
    }

    const { data, error } = await supabase.rpc("set_store_fiscal_profile_data", {
      p_store_id: params.storeId,
      p_environment: params.environment ?? null,
      p_provider: provider,
      p_country_code: params.countryCode ?? "CO",
      p_legal_name: params.legalName ?? null,
      p_tax_id: params.taxId ?? null,
      p_address: params.address ?? null,
      p_commercial_name: params.commercialName ?? null,
      p_email: params.email ?? null,
      p_phone: params.phone ?? null,
      p_country_fiscal_data: params.countryFiscalData ?? {},
      p_enabled: params.enabled ?? null,
      p_sandbox_enabled: params.sandboxEnabled ?? null,
      p_production_enabled: params.productionEnabled ?? null,
      p_settings: params.settings ?? null,
    });

    return { error, data: (data as StoreFiscalProfile | null) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
};
