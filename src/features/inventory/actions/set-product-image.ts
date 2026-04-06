"use server";

import { createServer } from "@/lib/supabase/server";

export const setProductImageAction = async ({
  productId,
  imageUrl,
}: {
  productId: string;
  imageUrl: string;
}): Promise<{ error: string | null }> => {
  const supabase = await createServer();

  const { error } = await supabase.rpc("set_product_image", {
    p_product_id: productId,
    p_image_url: imageUrl,
  });

  if (error) {
    console.error("RPC Error (set_product_image):", error);
    return { error: error.message };
  }

  return { error: null };
};
