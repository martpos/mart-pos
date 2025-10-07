// app/dashboard/stores/[id]/settings/page.tsx
import { createServer } from "@/lib/supabase/server";
import StoreSettingsCard from "./_components/store-settings-card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { IconShieldOff } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import DesactiveStoreFormCard from "./_components/desactive-store-form-card";

export default async function PageSettingsStore({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

  // Cargar datos del store con RLS (owner/admin)
  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  console.log(" singleStore:", singleStore);

  if (singleStore?.current_user_role !== "owner") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconShieldOff className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>Acceso restringido</EmptyTitle>
          <EmptyDescription>
            No tienes permisos para editar esta tienda. Solo el{" "}
            <b>propietario</b> (Owner) puede realizar cambios en la
            configuración general.
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={`/stores/${storeId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  if (storeError || !singleStore) {
    return (
      <div className="p-6">Error cargando store: {storeError?.message}</div>
    );
  }

  return (
    <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
      <h1 className="text-2xl font-semibold">Configuración de la Tienda</h1>
      <StoreSettingsCard store={singleStore} />
      <DesactiveStoreFormCard store={singleStore} />
    </div>
  );
}
