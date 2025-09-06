import { createClient } from "@/lib/supabase/server";

export async function createInventory(input: {
  business_id: string;
  name: string;
  description?: string;
}) {
  const supabase = await createClient();

  // Traemos al usuario logeado (para validar que exista sesión)
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { data: null, error: "No estás autenticado" };
  }

  // Insertamos inventario. No pasamos user_id porque en esta versión
  // la tabla inventories solo necesita business_id (RLS se encarga).
  const { data, error } = await supabase
    .from("inventories")
    .insert([
      {
        business_id: input.business_id,
        name: input.name,
        description: input.description ?? "",
      },
    ])
    .select()
    .single();

  return { data, error };
}
