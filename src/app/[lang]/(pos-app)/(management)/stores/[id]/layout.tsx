import { HideOnPath } from "@/components/hide-on-path";
import { SiteHeader } from "@/components/site-header";
import { createServer } from "@/lib/supabase/server";
import { Metadata } from "next";
import { LayoutUI } from "./components/layout-ui";
import { StoreDeactivatedCard } from "./components/store-deactivated-card";

export const metadata: Metadata = {
  title: "Gestión de Tienda",
  description: "Panel de administración de la tienda",
};

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string; id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId, lang } = await params;

  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  if (storeError?.message === "STORE_DEACTIVATED") {
    return <StoreDeactivatedCard storeId={storeId} />;
  }

  if (storeError || !singleStore) {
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

  const header_name = "Store - " + singleStore.name;

  return (
    <>
      <HideOnPath paths={[`/${lang}/stores/${storeId}/settings`]}>
        <SiteHeader>{header_name}</SiteHeader>
        <LayoutUI singleStore={singleStore}>{children}</LayoutUI>
      </HideOnPath>
      {children}
    </>
  );
}
