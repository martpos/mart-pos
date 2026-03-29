"use server";

import { createServer } from "@/lib/supabase/server";

export type StoreFiscalProviderAccountMetadata = {
  store_id: string;
  environment: "sandbox" | "production";
  provider?: string | null;
  exists: boolean;
  is_active: boolean;
  credential_keys: string[];
  has_credentials: boolean;
  last_validated_at?: string | null;
  last_error_code?: string | null;
  last_error_message?: string | null;
  technical_metadata?: Record<string, unknown> | null;
};

export async function getStoreFiscalProviderAccountAction(input: {
  storeId: string;
  environment?: "sandbox" | "production";
  provider?: string | null;
}) {
  if (!input.storeId) {
    return {
      data: null as StoreFiscalProviderAccountMetadata | null,
      error: null,
    };
  }

  const supabase = await createServer();
  const { data, error } = await supabase.rpc(
    "get_store_fiscal_provider_account",
    {
      p_store_id: input.storeId,
      p_environment: input.environment ?? "sandbox",
      p_provider: input.provider ?? "factus",
    },
  );

  return {
    data: (data as StoreFiscalProviderAccountMetadata | null) ?? null,
    error,
  };
}

export async function setStoreFiscalProviderAccountAction(input: {
  storeId: string;
  environment?: "sandbox" | "production";
  provider?: string | null;
  credentialData: Record<string, unknown>;
  technicalMetadata?: Record<string, unknown> | null;
  isActive?: boolean | null;
}) {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc(
    "set_store_fiscal_provider_account",
    {
      p_store_id: input.storeId,
      p_environment: input.environment ?? "sandbox",
      p_provider: input.provider ?? "factus",
      p_credential_data: input.credentialData ?? {},
      p_technical_metadata: input.technicalMetadata ?? {},
      p_is_active: input.isActive ?? true,
    },
  );

  return {
    data: (data as StoreFiscalProviderAccountMetadata | null) ?? null,
    error,
  };
}

export async function clearStoreFiscalProviderAccountAction(input: {
  storeId: string;
  environment?: "sandbox" | "production";
  provider?: string | null;
}) {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc(
    "clear_store_fiscal_provider_account",
    {
      p_store_id: input.storeId,
      p_environment: input.environment ?? "sandbox",
      p_provider: input.provider ?? "factus",
    },
  );

  return {
    data: (data as StoreFiscalProviderAccountMetadata | null) ?? null,
    error,
  };
}
