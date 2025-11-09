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
  IconBan,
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

  console.log(singleStore, storeError);

  // 🧩 Extract message safely
  const errorMessage = storeError?.message || "";

  // ============================
  // 💥 1️⃣ Tienda desactivada — Owner
  // ============================
  if (errorMessage.includes("STORE_DEACTIVATED_OWNER")) {
    return <StoreDeactivatedCard storeId={storeId} />;
  }

  // ============================
  // 🚷 2️⃣ Tienda desactivada — Empleado
  // ============================
  if (errorMessage.includes("STORE_DEACTIVATED_EMPLOYEE")) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-amber-100 dark:bg-amber-900/20"
            >
              <IconBan className="h-10 w-10 text-amber-500 dark:text-amber-400" />
            </EmptyMedia>
            <EmptyTitle>Tienda desactivada por el propietario</EmptyTitle>
            <EmptyDescription>
              El propietario ha desactivado esta tienda. No puedes acceder hasta
              que sea reactivada.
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

  // ============================
  // 🧑‍💼 3️⃣ Empleado desactivado
  // ============================
  if (errorMessage.includes("EMPLOYEE_DEACTIVATED")) {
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
              Tu perfil de empleado se encuentra desactivado. Contacta al
              propietario o administrador para resolverlo.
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

  // ============================
  // 🧱 4️⃣ Acceso restringido o error genérico
  // ============================
  if (storeError || !singleStore) {
    const isAccessDenied =
      errorMessage.includes("ACCESS_DENIED") ||
      errorMessage.includes("Access denied");

    const errorTitle = isAccessDenied
      ? "Acceso restringido"
      : errorMessage.includes("STORE_NOT_FOUND")
        ? "Tienda no encontrada"
        : "Error al cargar la tienda";

    const errorDescription = isAccessDenied
      ? "No tienes permisos para acceder a esta tienda."
      : errorMessage ||
        "La tienda que intentas abrir no existe o fue eliminada.";

    const Icon = isAccessDenied
      ? IconShieldOff
      : errorMessage.includes("STORE_NOT_FOUND")
        ? IconBuildingStore
        : IconAlertTriangle;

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

  // ============================
  // ✅ 5️⃣ Tienda activa → render normal
  // ============================
  const headerName = `Tienda • ${singleStore.name}`;

  return (
    <>
      <SiteHeader>{headerName}</SiteHeader>
      <LayoutUI singleStore={singleStore}>{children}</LayoutUI>
    </>
  );
}
