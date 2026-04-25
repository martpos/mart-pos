"use client";

import { createClient } from "@/lib/supabase/client";

function getFileExtension(file: File) {
  const ext = file.name.split(".").pop()?.trim().toLowerCase();
  return ext && ext.length > 0 ? ext : "png";
}

export async function uploadProductImageFile({
  storeId,
  targetId,
  imageFile,
}: {
  storeId: string;
  targetId: string;
  imageFile: File;
}) {
  const supabase = createClient();
  const ext = getFileExtension(imageFile);
  const path = `${storeId}/${targetId}/main.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, imageFile, {
      upsert: true,
      contentType: imageFile.type,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function removeProductImageFile(imageUrl: string | null | undefined) {
  if (!imageUrl) return;

  const marker = "/storage/v1/object/public/product-images/";
  const [pathWithQuery] = imageUrl.split(marker).slice(1);
  if (!pathWithQuery) return;

  const [path] = pathWithQuery.split("?");
  if (!path) return;

  const supabase = createClient();
  await supabase.storage.from("product-images").remove([path]);
}
