"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import type { Product } from "./columns";

export function ToggleProductDialog({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isActive = product.status === "active";

  async function handleToggle() {
    try {
      setLoading(true);
      const { error } = await supabase.rpc("toggle_product_status", {
        p_product_id: product.id,
        p_active: !isActive,
      });

      if (error) {
        console.error(error);
        alert(`Error: ${error.message}`);
        return;
      }

      router.refresh();
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      alert("Error al cambiar el estado del producto.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isActive ? (
              <>
                <EyeOff className="h-5 w-5 text-red-500" />
                Desactivar producto
              </>
            ) : (
              <>
                <Eye className="h-5 w-5 text-green-600" />
                Activar producto
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground mt-1">
          El producto <strong>{product.name}</strong> se marcará como{" "}
          <span className="font-semibold">
            {isActive ? "inactivo" : "activo"}
          </span>{" "}
          y será {isActive ? "ocultado del inventario" : "visible nuevamente"}.
        </p>

        <div className="flex justify-end gap-2 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleToggle}
            disabled={loading}
            variant={isActive ? "destructive" : "secondary"}
          >
            {loading
              ? "Procesando..."
              : isActive
                ? "Desactivar producto"
                : "Activar producto"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
