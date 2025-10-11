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

export function AddStockDialog({ product, open, onOpenChange }: any) {
  const [qty, setQty] = useState<number>(0);
  const [cost, setCost] = useState<number>(product.cost_price ?? 0);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  async function handleAddStock() {
    try {
      setLoading(true);
      const { error } = await supabase.rpc("add_stock", {
        p_store: product.store_id,
        p_product: product.id,
        p_qty: qty,
        p_cost: cost,
      });
      if (error) throw error;

      router.refresh();
      onOpenChange(false);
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
          <DialogTitle>Agregar stock</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Cantidad a agregar</Label>
            <Input
              type="number"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Costo unitario</Label>
            <Input
              type="number"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
            />
          </div>
          <Button onClick={handleAddStock} disabled={loading || qty <= 0}>
            {loading ? "Guardando..." : "Agregar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
