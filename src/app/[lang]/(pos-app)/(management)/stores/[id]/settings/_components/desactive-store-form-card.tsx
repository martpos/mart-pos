"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface DesactiveStoreFormCardProps {
  store: {
    id: string;
    name: string;
    is_active: boolean;
  };
}

export default function DesactiveStoreFormCard({
  store,
}: DesactiveStoreFormCardProps) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(store.is_active);

  const handleToggle = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("toggle_store_active", {
      p_store_id: store.id,
      p_active: !isActive,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setIsActive(data.is_active);
    toast.success(
      data.is_active
        ? "Tienda activada correctamente"
        : "Tienda desactivada correctamente"
    );
  };

  return (
    <Card className="border border-red-500/80">
      <CardHeader>
        <CardTitle>Estado actual</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Puedes activar o desactivar temporalmente la tienda. Cuando está
          inactiva, los empleados no podrán ingresar ni operar. Esta tienda
          está:{" "}
          <Badge
            variant={isActive ? "outline" : "destructive"}
            className="mt-1 capitalize text-sm"
          >
            {isActive ? "Activa" : "Desactivada"}
          </Badge>
        </p>
      </CardHeader>

      <CardContent className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        {/* Botón y diálogo */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant={isActive ? "destructive" : "default"}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="animate-spin h-4 w-4" />
              ) : isActive ? (
                "Desactivar tienda"
              ) : (
                "Activar tienda"
              )}
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {isActive ? "¿Desactivar tienda?" : "¿Activar tienda?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {isActive
                  ? "Si desactivas la tienda, los empleados no podrán acceder ni realizar operaciones hasta que la actives nuevamente."
                  : "Al activar la tienda, los empleados podrán volver a operar con normalidad."}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleToggle} disabled={loading}>
                {loading ? (
                  <Loader2 className="animate-spin h-4 w-4" />
                ) : (
                  "Confirmar"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
