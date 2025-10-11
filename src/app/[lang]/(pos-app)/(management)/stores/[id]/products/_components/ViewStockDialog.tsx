// eslint-disable-next-line react-hooks/exhaustive-deps

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function ViewStockDialog({ product, open, onOpenChange }: any) {
  const supabase = createClient();
  const [stock, setStock] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;

    (async () => {
      const { data, error } = await supabase.rpc("get_stock", {
        p_store: product.store_id,
        p_product: product.id,
      });

      if (!error) setStock(data);
      else {
        console.error(error);
        setStock(0);
      }
    })();
  }, [open, product.id, product.store_id]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Stock actual</DialogTitle>
        </DialogHeader>
        <div className="text-center text-lg font-semibold">
          {stock === null ? "Cargando..." : `${stock} unidades`}
        </div>
      </DialogContent>
    </Dialog>
  );
}
