"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const editStoreAction = async (params: {
  storeId: string;
  employeeId: string;
  name?: string | null;
  address?: string | null;
  phone?: string | null;
  logoUrl?: string | null;
  city?: string | null;
  timezone?: string | null;
  locale?: string | null;
  postalCode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<{ error: PostgrestError | null; data: any | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("update_store", {
      p_store_id: params.storeId,
      p_employee_id: params.employeeId,
      p_name: params.name ?? null,
      p_address: params.address ?? null,
      p_phone: params.phone ?? null,
      p_logo_url: params.logoUrl ?? null,
      p_city: params.city ?? null,
      p_timezone: params.timezone ?? null,
      p_locale: params.locale ?? null,
      p_postal_code: params.postalCode ?? null,
      p_latitude: params.latitude ?? null,
      p_longitude: params.longitude ?? null,
    });
    return { error, data };
  } catch (error: any) {
    return { error, data: null };
  }
};
