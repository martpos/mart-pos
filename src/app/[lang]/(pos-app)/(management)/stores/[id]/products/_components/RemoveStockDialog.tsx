"use client";

import { useEffect, useState } from "react";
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

export function RemoveStockDialog({ product, open, onOpenChange }: any) {
  const [qty, setQty] = useState<string>("");
  const [reason, setReason] = useState("");
  const [stock, setStock] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  // Cargar stock actual
  useEffect(() => {
    if (!open) return;
    (async () => {
      const { data, error } = await supabase.rpc("get_stock", {
        p_store: product.store_id,
        p_product: product.id,
      });
      setStock(!error ? data : 0);
    })();
  }, [open, product.id, product.store_id, supabase]);

  async function handleRemoveStock() {
    try {
      setLoading(true);
      const quantity = Number(qty);
      if (isNaN(quantity) || quantity <= 0) return alert("Cantidad inválida.");
      if (stock !== null && quantity > stock)
        return alert(`No puedes quitar más de ${stock} unidades disponibles.`);

      const { error } = await supabase.rpc("remove_stock", {
        p_store: product.store_id,
        p_product: product.id,
        p_qty: quantity,
        p_reason: reason || "ajuste manual",
      });
      if (error) throw error;

      router.refresh();
      onOpenChange(false);
      setQty("");
      setReason("");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Quitar stock del producto</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Stock actual */}
          <div className="text-sm text-muted-foreground">
            Stock disponible:{" "}
            <span className="font-semibold">
              {stock === null ? "Cargando..." : `${stock} unidades`}
            </span>
          </div>

          {/* Cantidad a quitar */}
          <div>
            <Label htmlFor="qty">Cantidad a quitar</Label>
            <Input
              id="qty"
              type="number"
              value={qty}
              placeholder="Ej: 3"
              onChange={(e) => {
                const val = e.target.value;
                if (Number(val) < 0) return;
                if (stock !== null && Number(val) > stock) return;
                setQty(val);
              }}
              min={1}
              max={stock ?? undefined}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Solo puedes quitar hasta {stock ?? 0} unidades.
            </p>
          </div>

          {/* Motivo */}
          <div>
            <Label htmlFor="reason">Motivo</Label>
            <Input
              id="reason"
              type="text"
              placeholder="Ej: producto dañado"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Puedes registrar el motivo de este ajuste para mantener historial.
            </p>
          </div>

          {/* Acción */}
          <Button
            variant="destructive"
            onClick={handleRemoveStock}
            disabled={loading || Number(qty) <= 0}
            className="w-full"
          >
            {loading ? "Procesando..." : "Quitar stock"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
