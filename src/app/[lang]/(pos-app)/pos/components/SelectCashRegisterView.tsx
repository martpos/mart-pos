"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Monitor, ArrowRightCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

export function SelectCashRegisterView({
  store,
  registers,
}: {
  store: any;
  registers: any[];
}) {
  const router = useRouter();
  const params = useSearchParams();

  const handleSelect = (registerId: string) => {
    const current = new URLSearchParams(Array.from(params.entries()));
    current.set("store", store.id);
    current.set("cj", registerId);
    router.push(`?${current.toString()}`);
  };

  return (
    <div className="flex flex-col items-center justify-center h-[80vh] space-y-8">
      <h2 className="text-2xl font-semibold text-center">
        💰 Selecciona una caja registradora
      </h2>

      <div className="grid gap-4 w-full max-w-md">
        {registers.map((register) => (
          <Card
            key={register.id}
            className="cursor-pointer transition hover:shadow-lg"
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="h-4 w-4 text-muted-foreground" />
                {register.name}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Estado:{" "}
                {register.is_active ? (
                  <span className="text-green-600">Activa</span>
                ) : (
                  <span className="text-red-600">Inactiva</span>
                )}
              </span>
              <Button
                size="sm"
                onClick={() => handleSelect(register.id)}
                disabled={!register.is_active}
              >
                <ArrowRightCircle className="mr-1 h-4 w-4" />
                Usar
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
