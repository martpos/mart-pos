"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createCategory(formData: FormData) {
  const supabase = await createClient();

  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("El nombre es requerido");

  const { error } = await supabase.from("categories").insert([
    {
      name,
      is_active: true,
    },
  ]);

  if (error) throw error;

  // Revalida la página actual
  revalidatePath("/categories");
}
