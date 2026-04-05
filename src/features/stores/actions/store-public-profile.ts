"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export type StorePublicHour = {
  day_of_week: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: boolean;
};

export type StorePublicProfile = {
  store_id: string;
  slug: string | null;
  is_public: boolean;
  description: string | null;
  public_phone: string | null;
  public_email: string | null;
  whatsapp_url: string | null;
  website_url: string | null;
  show_address: boolean;
  business_type: string | null;
  is_verified: boolean;
  verification_status: string | null;
  can_change_slug: boolean;
  slug_next_change_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  hours: StorePublicHour[];
};

export const getMyStorePublicProfileAction = async (params: {
  store_id: string;
  actor_employee_id: string;
}): Promise<{ error: PostgrestError | null; data: StorePublicProfile | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_my_store_public_profile", {
      p_store_id: params.store_id,
      p_actor_employee_id: params.actor_employee_id,
    });
    return { error, data: (data as StorePublicProfile | null) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
};

export const upsertStorePublicProfileAction = async (params: {
  store_id: string;
  actor_employee_id: string;
  slug: string | null;
  is_public: boolean;
  description: string | null;
  public_phone: string | null;
  public_email: string | null;
  whatsapp_url: string | null;
  website_url: string | null;
  show_address: boolean;
  business_type: string | null;
  hours: StorePublicHour[];
}): Promise<{ error: PostgrestError | null; data: { store_id: string; slug: string | null; is_public: boolean } | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("upsert_store_public_profile", {
      p_store_id: params.store_id,
      p_actor_employee_id: params.actor_employee_id,
      p_slug: params.slug,
      p_is_public: params.is_public,
      p_description: params.description,
      p_public_phone: params.public_phone,
      p_public_email: params.public_email,
      p_whatsapp_url: params.whatsapp_url,
      p_website_url: params.website_url,
      p_show_address: params.show_address,
      p_business_type: params.business_type,
      p_hours: params.hours,
    });
    return { error, data: data as any };
  } catch (error: any) {
    return { error, data: null };
  }
};

export const checkSlugAvailableAction = async (params: {
  slug: string;
  store_id: string;
}): Promise<{ error: PostgrestError | null; data: { available: boolean; reason: "TAKEN" | "RESERVED" | "INVALID_FORMAT" | null } | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("check_store_public_slug_available", {
      p_slug: params.slug,
      p_store_id: params.store_id,
    });
    return { error, data: data as any };
  } catch (error: any) {
    return { error, data: null };
  }
};
