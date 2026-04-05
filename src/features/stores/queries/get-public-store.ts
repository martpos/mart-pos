import { createServer } from "@/lib/supabase/server";
import type { PublicStore } from "../actions/get-public-store";

export async function getPublicStoreBySlug(slug: string): Promise<PublicStore | null> {
  const supabase = await createServer();
  try {
    const { data } = await supabase.rpc("get_public_store_by_slug", {
      p_slug: slug,
    });
    return (data as PublicStore | null) ?? null;
  } catch {
    return null;
  }
}
