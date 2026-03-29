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
  nit?: string | null;
  dv?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  municipality_id?: number | null;
  tribute_id?: number | null;
  organization_type_id?: number | null;
  identification_document_id?: number | null;
  responsibilities?: unknown[] | null;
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
  legalName?: string | null;
  tradeName?: string | null;
  nit?: string | null;
  billingEmail?: string | null;
  billingPhone?: string | null;
  address?: string | null;
  identificationDocumentId?: number | null;
  dv?: string | null;
  municipalityId?: number | null;
  organizationTypeId?: number | null;
  tributeId?: number | null;
  fiscalResponsibilities?: unknown[] | null;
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
    const responsibilities = Array.isArray(params.fiscalResponsibilities)
      ? params.fiscalResponsibilities
      : [];

    if (!exists) {
      const { data, error } = await supabase.rpc("create_store_fiscal_profile", {
        p_store_id: params.storeId,
        p_environment: params.environment ?? "sandbox",
        p_provider: provider,
        p_legal_name: params.legalName ?? null,
        p_nit: params.nit ?? null,
        p_address: params.address ?? null,
        p_municipality_id: params.municipalityId ?? null,
        p_tribute_id: params.tributeId ?? null,
        p_organization_type_id: params.organizationTypeId ?? null,
        p_identification_document_id: params.identificationDocumentId ?? null,
        p_commercial_name: params.tradeName ?? null,
        p_dv: params.dv ?? null,
        p_email: params.billingEmail ?? null,
        p_phone: params.billingPhone ?? null,
        p_responsibilities: responsibilities,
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
      p_legal_name: params.legalName ?? null,
      p_nit: params.nit ?? null,
      p_address: params.address ?? null,
      p_municipality_id: params.municipalityId ?? null,
      p_tribute_id: params.tributeId ?? null,
      p_organization_type_id: params.organizationTypeId ?? null,
      p_identification_document_id: params.identificationDocumentId ?? null,
      p_commercial_name: params.tradeName ?? null,
      p_dv: params.dv ?? null,
      p_email: params.billingEmail ?? null,
      p_phone: params.billingPhone ?? null,
      p_responsibilities: responsibilities,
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
