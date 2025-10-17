"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function AddStockDialog({ product, open, onOpenChange }: any) {
  const [qty, setQty] = useState<number>(0);
  const [cost, setCost] = useState<number>(product.cost_price ?? 0);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  async function handleAddStock() {
    if (qty <= 0) {
      toast.error("La cantidad debe ser mayor a 0");
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase.rpc("add_stock", {
        p_store: product.store_id,
        p_product: product.id,
        p_qty: qty,
        p_cost: cost,
      });

      if (error) {
        toast.error("Error agregando stock: " + error.message);
        return;
      }

      toast.success("Stock actualizado correctamente");
      router.refresh();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(`Error inesperado, ${err}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agregar stock</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Ingrese la cantidad y costo para actualizar el inventario.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          {/* Cantidad */}
          <div className="space-y-1">
            <Label htmlFor="qty">Cantidad a agregar</Label>
            <Input
              id="qty"
              type="number"
              min={1}
              step={1}
              placeholder="Ej: 10"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            />
          </div>

          {/* Costo unitario */}
          <div className="space-y-1">
            <Label htmlFor="cost">Costo unitario</Label>
            <Input
              id="cost"
              type="number"
              min={0}
              step="0.01"
              placeholder="Ej: 2.50"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
            />
          </div>

          <Button
            onClick={handleAddStock}
            disabled={loading || qty <= 0 || cost < 0}
            className="w-full"
          >
            {loading ? "Guardando..." : "Agregar stock"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
