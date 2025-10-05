import { createServer } from "@/lib/supabase/server";
import { LayoutUI } from "./components/layout-ui";
import { HideOnPath } from "@/components/hide-on-path";

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string; id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId, lang } = await params;

  // 🧩 Llamada segura vía RPC (controlada desde el servidor)
  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  // 🚫 Si ocurre un error o el usuario no tiene permisos
  if (storeError || !singleStore) {
    console.error("Error al cargar tienda:", storeError);
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {storeError?.message === "Access denied to this store"
            ? "No tienes permiso para acceder a esta tienda."
            : storeError?.message
            ? `Error: ${storeError.message}`
            : "No se encontró la tienda solicitada."}
        </p>
      </div>
    );
  }

  // ✅ Render principal
  return (
    <HideOnPath
      paths={[`/${lang}/stores/${storeId}/settings`]}
      fallback={children}
    >
      <LayoutUI singleStore={singleStore}>{children}</LayoutUI>
    </HideOnPath>
  );
}
