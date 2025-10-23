"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export function StoreDeactivatedCard({ storeId }: { storeId: string }) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [activated, setActivated] = useState(false);

  const handleReactivate = async () => {
    setLoading(true);
    const { error } = await supabase.rpc("toggle_store_active", {
      p_store_id: storeId,
      p_active: true,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setActivated(true);
    toast.success("Tienda activada correctamente, recargando...");
    window.location.reload();
  };

  if (activated) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-muted-foreground">Actualizando...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <Card className="w-[380px] border border-muted/40 text-center">
        <CardHeader>
          <CardTitle>Tienda Desactivada</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Esta tienda está actualmente desactivada. Los empleados no pueden
            acceder ni realizar operaciones.
          </p>
          <Button
            onClick={handleReactivate}
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" /> Activando...
              </>
            ) : (
              "Activar tienda"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
