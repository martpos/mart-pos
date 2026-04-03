"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export type PublicStoreHour = {
  day_of_week: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: boolean;
};

export type PublicStore = {
  store_id: string;
  store_name: string;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  country: string | null;
  city: string | null;
  currency_code: string | null;
  store_type: string | null;
  slug: string;
  description: string | null;
  public_phone: string | null;
  public_email: string | null;
  whatsapp_url: string | null;
  website_url: string | null;
  business_type: string | null;
  is_verified: boolean;
  verification_status: string | null;
  hours: PublicStoreHour[];
};

export type PublicStoreProduct = {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  category_id: string | null;
  total_count: number;
};

export const getPublicStoreBySlugAction = async (
  slug: string,
): Promise<{ error: PostgrestError | null; data: PublicStore | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_public_store_by_slug", {
      p_slug: slug,
    });
    return { error, data: (data as PublicStore | null) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
};

export const getPublicStoreProductsAction = async (params: {
  slug: string;
  search?: string | null;
  category_id?: string | null;
  limit?: number;
  offset?: number;
}): Promise<{ error: PostgrestError | null; data: PublicStoreProduct[] | null }> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_public_store_products", {
      p_slug: params.slug,
      p_search: params.search ?? null,
      p_category_id: params.category_id ?? null,
      p_limit: params.limit ?? 20,
      p_offset: params.offset ?? 0,
    });
    return { error, data: (data as PublicStoreProduct[] | null) ?? null };
  } catch (error: any) {
    return { error, data: null };
  }
};
