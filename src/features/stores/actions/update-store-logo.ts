"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export const updateStoreLogoAction = async (params: {
  storeId: string;
  file: File | null;
  remove?: boolean;
}): Promise<{
  error: PostgrestError | null;
  data: { logoUrl: string | null };
}> => {
  const supabase = await createServer();

  try {
    if (params.remove) {
      await supabase.storage
        .from("store-logo")
        .remove([`${params.storeId}/logo.png`]);

      const { error } = await supabase.rpc("set_store_logo", {
        p_store_id: params.storeId,
        p_logo_url: null,
      });

      return { error, data: { logoUrl: null } };
    }

    if (!params.file) {
      return { error: null, data: { logoUrl: null } };
    }

    const path = `${params.storeId}/logo.png`;
    const { error: uploadError } = await supabase.storage
      .from("store-logo")
      .upload(path, params.file, {
        upsert: true,
        contentType: params.file.type,
      });

    if (uploadError) {
      return { error: uploadError as any, data: { logoUrl: null } };
    }

    const { data } = supabase.storage.from("store-logo").getPublicUrl(path);
    const bustedUrl = `${data.publicUrl}?v=${Date.now()}`;

    const { error } = await supabase.rpc("set_store_logo", {
      p_store_id: params.storeId,
      p_logo_url: bustedUrl,
    });

    return { error, data: { logoUrl: bustedUrl } };
  } catch (error: any) {
    return { error, data: { logoUrl: null } };
  }
};
