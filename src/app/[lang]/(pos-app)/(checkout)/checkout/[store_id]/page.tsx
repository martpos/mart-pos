import { LoadingRedirect } from "@/components/loading-redirect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { createServer } from "@/lib/supabase/server";
import { IconCashRegister } from "@tabler/icons-react";
import { ArrowLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { ErrorCard } from "../../_components/error-card";

export default async function PageStoreIDCheckout({
  params,
}: {
  params: Promise<{ store_id: string; lang: string }>;
}) {
  const { store_id, lang } = await params;
  const supabase = await createServer();

  const { data: employee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    { p_store_id: store_id }
  );

  if (employeeError) {
    console.log("current_employee_in_store:", employeeError);
    return (
      <ErrorCard
        title="Error al cargar tu información"
        description="No se pudo obtener tu estado de empleado en esta tienda."
        hideSidebar
        backUrl={`/checkout`}
        actionLabel="Volver a las tiendas"
        details={employeeError.message}
      />
    );
  }

  if (!employee?.is_active) {
    return (
      <ErrorCard
        title="Acceso denegado"
        description="Tu cuenta de empleado está desactivada en esta tienda."
        actionLabel="Volver a las tiendas"
        hideSidebar
        backUrl={`/${lang}/checkout`}
      />
    );
  }
  const { data: store, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: store_id }
  );

  if (storeError) {
    // caso especial
    if (storeError.message === "STORE_DEACTIVATED_OWNER") {
      return (
        <ErrorCard
          title="Tienda desactivada"
          description="La tienda fue desactivada por el propietario. Actívala desde el panel de administración para continuar."
          actionLabel="Volver a las tiendas"
          hideSidebar
          backUrl={`/${lang}/checkout`}
        />
      );
    }

    console.log("get_store_by_id:", storeError);

    return (
      <ErrorCard
        title="Error al cargar la tienda"
        description="Ocurrió un problema al obtener la información de la tienda."
        details={storeError.message}
        actionLabel="Volver a las tiendas"
        hideSidebar
        backUrl={`/${lang}/checkout`}
      />
    );
  }

  const { data: cash_registers, error: registersError } = await supabase.rpc(
    "get_cash_registers_by_employee",
    { p_store_id: store_id }
  );

  if (registersError) {
    console.log("get_cash_registers_by_employee:", registersError);

    return (
      <ErrorCard
        title="Error al cargar cajas"
        description="No fue posible cargar las cajas registradoras asignadas."
        hideSidebar
        details={registersError.message}
      />
    );
  }

  const { data: countStores } = await supabase
    .rpc("get_user_stores")
    .select("id");

  if (cash_registers.length === 0) {
    return (
      <ErrorCard
        title="No hay cajas registradoras"
        description="Esta tienda no tiene cajas asignadas. Contacta al administrador."
        hideSidebar
        actionLabel="Volver a las tiendas"
        backUrl={`/${lang}/checkout`}
      />
    );
  }

  if (cash_registers.length === 1) {
    return (
      <LoadingRedirect to={`/checkout/${store_id}/${cash_registers[0].id}`} />
    );
  }

  return (
    <div className="p-10 mt-10 space-y-5 max-w-2xl mx-auto">
      {countStores && countStores.length > 1 && (
        <div className="flex justify-start">
          <Button asChild variant="link" size="sm">
            <Link
              href={`/${lang}/checkout`}
              className="flex items-center gap-2"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Volver a las tiendas
            </Link>
          </Button>
        </div>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">{store.name}</CardTitle>
          <div>
            <span className="text-sm text-muted-foreground">Tu rol:</span>{" "}
            <Badge variant="outline">{store.current_user_role}</Badge>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="flex items-center w-full justify-between">
          <div className="space-y-6 w-full">
            <div>
              <h2 className="font-semibold">
                Selecciona una caja registradora
              </h2>
              <p className="text-muted-foreground text-sm">
                Elige una de las cajas disponibles para comenzar a vender.
              </p>
            </div>

            <ItemGroup>
              {cash_registers.map((cash_register: any) => (
                <Item
                  className="px-0 [a]:hover:bg-transparent group rounded-none not-last:border-b-input"
                  asChild
                  key={cash_register.id}
                >
                  <Link
                    href={`/checkout/${cash_register.store_id}/${cash_register.id}`}
                  >
                    <>
                      <ItemMedia className="max-md:hidden" variant="icon">
                        <IconCashRegister className="w-5 h-5" />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{cash_register.name}</ItemTitle>
                        <ItemDescription>
                          <Badge
                            variant={
                              cash_register.is_active ? "green" : "outline"
                            }
                          >
                            {cash_register.is_active ? "Activada" : "Inactiva"}
                          </Badge>
                        </ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <ChevronRightIcon className="size-4 transition-all relative -left-1 group-hover:left-0 group-hover:size-5" />
                      </ItemActions>
                    </>
                  </Link>
                </Item>
              ))}
            </ItemGroup>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
