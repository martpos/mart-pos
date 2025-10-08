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
          <DialogTitle>
            {isActive ? "Desactivar producto" : "Activar producto"}
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground">
          ¿Estás seguro de que quieres {isActive ? "desactivar" : "activar"} el
          producto <strong>{product.name}</strong>?
        </p>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            variant={isActive ? "destructive" : "default"}
            onClick={handleToggle}
            disabled={loading}
          >
            {loading ? "Procesando..." : isActive ? "Desactivar" : "Activar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
