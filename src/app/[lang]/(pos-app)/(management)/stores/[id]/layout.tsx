import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { createServer } from "@/lib/supabase/server";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconBuildingStore,
  IconShieldOff,
  IconUserX,
} from "@tabler/icons-react";
import { Metadata } from "next";
import Link from "next/link";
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
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  // 🏪 Estado 1: Tienda desactivada
  if (storeError?.message === "STORE_DEACTIVATED") {
    return <StoreDeactivatedCard storeId={storeId} />;
  }

  // 🚷 Estado 2: Empleado desactivado
  if (storeError?.message === "EMPLOYEE_DEACTIVATED") {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-amber-100 dark:bg-amber-900/20"
            >
              <IconUserX className="h-10 w-10 text-amber-500 dark:text-amber-400" />
            </EmptyMedia>
            <EmptyTitle>Perfil de empleado desactivado</EmptyTitle>
            <EmptyDescription>
              Tu perfil de empleado en esta tienda se encuentra desactivado. Por
              favor, contacta al propietario o administrador si crees que se
              trata de un error, o selecciona otra tienda para continuar.
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <Button asChild variant="outline">
              <Link href="/stores">
                <IconArrowLeft className="mr-2 h-4 w-4" />
                Volver a mis tiendas
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  // 🚫 Estado 3: Error genérico o sin datos
  if (storeError || !singleStore) {
    const isAccessDenied =
      storeError?.message === "Access denied to this store";

    const errorTitle = isAccessDenied
      ? "Acceso restringido"
      : storeError?.message
        ? "Error al cargar la tienda"
        : "Tienda no encontrada";

    const errorDescription = isAccessDenied
      ? "No tienes permisos para acceder a esta tienda. Solo el propietario o un administrador puede visualizar esta información."
      : storeError?.message
        ? storeError.message
        : "La tienda que intentas abrir no existe o fue eliminada.";

    const errorIcon = isAccessDenied
      ? IconShieldOff
      : storeError?.message
        ? IconAlertTriangle
        : IconBuildingStore;

    const Icon = errorIcon;

    return (
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-red-100 dark:bg-red-900/20"
            >
              <Icon className="h-10 w-10 text-red-500 dark:text-red-400" />
            </EmptyMedia>
            <EmptyTitle>{errorTitle}</EmptyTitle>
            <EmptyDescription>{errorDescription}</EmptyDescription>
          </EmptyHeader>

          <EmptyContent className="space-x-3">
            <Button asChild variant="outline">
              <Link href="/stores">
                <IconArrowLeft className="mr-2 h-4 w-4" />
                Volver al listado
              </Link>
            </Button>

            {isAccessDenied ? (
              <Button asChild>
                <Link href="/support">Contactar soporte</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/stores/new">Crear nueva tienda</Link>
              </Button>
            )}
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  // ✅ Estado 4: Tienda activa → render normal
  const headerName = `Tienda • ${singleStore.name}`;

  return (
    <>
      <SiteHeader>{headerName}</SiteHeader>
      <LayoutUI singleStore={singleStore}>{children}</LayoutUI>
    </>
  );
}
