import { LoadingRedirect } from "@/components/loading-redirect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { createServer } from "@/lib/supabase/server";
import { IconBuildingStore } from "@tabler/icons-react";
import { ChevronRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ErrorCard } from "../_components/error-card";

export default async function PageCheckout() {
  const supabase = await createServer();

  const { data: stores, error: storesError } =
    await supabase.rpc("get_user_stores");

  if (storesError) {
    console.log("get_user_stores error:", storesError);

    return (
      <ErrorCard
        title="Error al cargar las tiendas"
        description="No fue posible obtener las tiendas asociadas a tu usuario."
        hideSidebar
        details={storesError.message}
      />
    );
  }

  if (!stores?.length) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconBuildingStore />
            </EmptyMedia>
            <EmptyTitle>No tienes tiendas disponibles</EmptyTitle>
            <EmptyDescription>
              Actualmente no estás asignado a ninguna tienda. Contacta al
              administrador.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href="/">Volver al inicio</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  if (stores.length === 1) {
    return <LoadingRedirect to={`/checkout/${stores[0].id}`} />;
  }

  const ownerStores = stores.filter((store: any) => store.is_owner);
  const otherStores = stores.filter((store: any) => !store.is_owner);

  return (
    <div className="p-10 mt-10 space-y-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-center flex-col">
        <h1 className="font-semibold text-lg">Selecciona una tienda</h1>
        <p className="text-muted-foreground text-sm">
          Estas son las tiendas en las que tienes acceso. Elige una para
          continuar al punto de venta.
        </p>
      </div>

      {ownerStores.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold">Tiendas que administras</h2>
          <StoreList stores={ownerStores} />
        </div>
      )}

      {otherStores.length > 0 && (
        <div className="space-y-3 pt-6">
          <h2 className="font-semibold">Otras tiendas</h2>
          <StoreList stores={otherStores} />
        </div>
      )}
    </div>
  );
}

function StoreList({ stores }: { stores: any[] }) {
  return (
    <ItemGroup className="space-y-3">
      {stores.map((store: any) => {
        const isActive = store.is_active;

        const StoreContent = (
          <>
            <ItemMedia variant="icon" className="rounded-md overflow-hidden">
              {store.image_url ? (
                <Image
                  src={store.image_url}
                  alt={store.name}
                  width={40}
                  height={40}
                  className="object-cover"
                />
              ) : (
                <IconBuildingStore className="w-6 h-6 text-muted-foreground" />
              )}
            </ItemMedia>

            <ItemContent>
              <ItemTitle className="flex items-center gap-2">
                {store.name}
                <Badge
                  variant={isActive ? "green" : "destructive"}
                  className="text-xs"
                >
                  {isActive ? "Activa" : "Inactiva"}
                </Badge>
              </ItemTitle>
              <ItemDescription className="text-muted-foreground text-sm">
                {store.address || "Sin dirección registrada"} •{" "}
                <span className="uppercase">{store.currency || "USD"}</span>
              </ItemDescription>
            </ItemContent>

            <ItemActions>
              {isActive ? (
                <ChevronRightIcon className="size-4 transition-all relative -left-1 group-hover:left-0 group-hover:size-5" />
              ) : (
                <Button size="sm" variant="outline" className="text-xs">
                  <Link href={`/stores/${store.id}`}>Activar tienda</Link>
                </Button>
              )}
            </ItemActions>
          </>
        );

        return (
          <Item
            key={store.id}
            variant="muted"
            className={`group border border-input ${
              !isActive ? "opacity-90" : ""
            }`}
            asChild={isActive}
          >
            {isActive ? (
              <Link href={`/checkout/${store.id}`}>{StoreContent}</Link>
            ) : (
              <>{StoreContent}</>
            )}
          </Item>
        );
      })}
    </ItemGroup>
  );
}
