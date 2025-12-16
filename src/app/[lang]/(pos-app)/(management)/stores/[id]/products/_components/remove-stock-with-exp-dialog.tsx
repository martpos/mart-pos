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

export function RemoveStockWithExpDialog({ storeId, open, onOpenChange }: any) {
  const supabase = createClient();
  const router = useRouter();

  const [batches, setBatches] = useState<any[]>([]);
  const [batchId, setBatchId] = useState<string>("");
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("damaged");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    supabase
      .rpc("get_batches_with_stock", { p_store_id: storeId })
      .then(({ data }) => setBatches(data || []));
  }, [open, storeId, supabase]);

  async function handleRemove() {
    setLoading(true);

    const { error } = await supabase.rpc("remove_stock_with_exp", {
      p_store_id: storeId,
      p_batch_id: batchId,
      p_qty: Number(qty),
      p_reason: reason,
    });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    router.refresh();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajustar stock por lote</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Lote</Label>
            <select
              className="w-full border rounded-md p-2"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
            >
              <option value="">Selecciona un lote</option>
              {batches.map((b) => (
                <option key={b.batch_id} value={b.batch_id}>
                  {b.expiration_date} · {b.quantity} unidades
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Cantidad</Label>
            <Input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>

          <div>
            <Label>Motivo</Label>
            <select
              className="w-full border rounded-md p-2"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              <option value="damaged">Dañado</option>
              <option value="lost">Perdido</option>
              <option value="manual_adjust">Corrección manual</option>
            </select>
          </div>

          <Button
            variant="destructive"
            onClick={handleRemove}
            disabled={!batchId || !qty || loading}
          >
            {loading ? "Procesando…" : "Enviar a merma"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
