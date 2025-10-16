"use client";

import {
  Item,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
  ItemMedia,
} from "@/components/ui/item";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { IconCashRegister } from "@tabler/icons-react";

export function SelectCashRegisterView({
  store,
  registers,
}: {
  store: any;
  registers: any[];
}) {
  const router = useRouter();
  const params = useSearchParams();

  const activeRegisters = registers.filter((r) => r.is_active);

  const handleSelect = (registerId: string) => {
    const current = new URLSearchParams(Array.from(params.entries()));
    current.set("store", store.id);
    current.set("cj", registerId);
    current.set("mode", "scan");
    router.push(`?${current.toString()}`);
  };

  return (
    <div className="flex flex-col w-full items-center justify-center h-screen space-y-8 px-4">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconCashRegister />
          </EmptyMedia>
          <EmptyTitle>
            {activeRegisters.length === 0
              ? "No hay cajas disponibles"
              : "Selecciona una caja para comenzar"}
          </EmptyTitle>
          <EmptyDescription>
            {activeRegisters.length === 0
              ? "Actualmente no tienes cajas registradoras activas o aún no has creado ninguna. Crea una caja desde la configuración de tu tienda para empezar a facturar."
              : "Estas son las cajas activas disponibles en esta tienda. Elige la que deseas abrir para iniciar tu sesión de ventas."}
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          {activeRegisters.length === 0 ? (
            <Button variant="default" onClick={() => router.push("/stores")}>
              Ir a configuración
            </Button>
          ) : (
            <div className="w-full max-w-2xl space-y-4">
              {activeRegisters.map((register) => (
                <Item key={register.id} variant="outline">
                  <ItemMedia variant="icon">
                    <IconCashRegister />
                  </ItemMedia>

                  <ItemContent>
                    <ItemTitle>{register.name}</ItemTitle>
                    <ItemDescription className="text-start">
                      Caja lista para iniciar una nueva sesión de ventas en{" "}
                      <span className="font-medium">{store?.name}</span>.
                    </ItemDescription>
                  </ItemContent>

                  <ItemActions>
                    <Button size="sm" onClick={() => handleSelect(register.id)}>
                      Entrar
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </ItemActions>
                </Item>
              ))}
            </div>
          )}
        </EmptyContent>
      </Empty>
    </div>
  );
}
