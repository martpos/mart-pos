"use server";

import { createServer } from "@/lib/supabase/server";
import { toOperationalPostgrestError } from "@/lib/errors/operational-error";
import { appLogger } from "@/lib/observability/logger";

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
    appLogger.error("INVENTORY", "RPC set_product_image failed", {
      productId,
      error,
    });
    return { error: error.message };
  }

  return { error: null };
};
