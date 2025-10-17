// /settings/page.tsx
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

  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  if (singleStore?.current_user_role !== "owner") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconShieldOff className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>Acceso restringido</EmptyTitle>
          <EmptyDescription>
            Solo el <b>propietario</b> puede editar la configuración general de
            la tienda.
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
    <div className="space-y-6 p-4 py-6 md:px-16 md:py-10">
      {/* 🔙 Botón de regreso */}
      <div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/stores/${storeId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a la tienda
          </Link>
        </Button>
      </div>

      {/* 🛠️ Encabezado de la sección */}
      <div>
        <h1 className="text-2xl font-semibold">Configuración de la Tienda</h1>
        <p className="text-muted-foreground text-sm">
          Modifica la información general y el estado de la tienda.
        </p>
      </div>

      <StoreSettingsCard store={singleStore} />
      <DesactiveStoreFormCard store={singleStore} />
    </div>
  );
}
