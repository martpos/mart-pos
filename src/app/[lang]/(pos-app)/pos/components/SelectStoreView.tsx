"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function SelectStoreView({ stores }: { stores: any[] }) {
  const router = useRouter();

  const handleSelect = (storeId: string) => {
    router.push(`?store=${storeId}`);
  };

  return (
    <div className="flex flex-col items-center justify-center h-[80vh] space-y-8">
      <h2 className="text-2xl font-semibold text-center">
        🏬 Selecciona una tienda
      </h2>
      <div className="grid gap-4 w-full max-w-md">
        {stores.map((store) => (
          <Card
            key={store.id}
            className="cursor-pointer transition hover:shadow-lg"
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                {store.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                {store.currency_code} •{" "}
                {store.is_active ? "Activa" : "Inactiva"}
              </span>
              <Button
                size="sm"
                onClick={() => handleSelect(store.id)}
                disabled={!store.is_active}
              >
                Entrar
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
