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
    <Card>
      <CardHeader>
        <CardTitle>Estado de la Tienda</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Esta tienda actualmente está
          </p>
          <Badge
            variant={isActive ? "outline" : "destructive"}
            className="mt-1 capitalize"
          >
            {isActive ? "Activa" : "Desactivada"}
          </Badge>
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant={isActive ? "destructive" : "default"}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="animate-spin h-4 w-4" />
              ) : isActive ? (
                "Desactivar"
              ) : (
                "Activar"
              )}
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {isActive ? "Desactivar tienda" : "Activar tienda"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {isActive
                  ? "¿Estás seguro de que deseas desactivar esta tienda? Los empleados no podrán acceder mientras esté inactiva."
                  : "¿Deseas activar nuevamente esta tienda? Los empleados volverán a tener acceso."}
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
