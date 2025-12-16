"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ExpiredItem = {
  batch_id: string;
  product_id: string;
  product_name: string;
  expiration_date: string;
  quantity: number;
};

export function ExpiredBatchesTable({
  storeId,
  items,
}: {
  storeId: string;
  items: ExpiredItem[];
}) {
  const supabase = createClient();
  const router = useRouter();

  const handleExpire = async (batchId: string) => {
    await supabase.rpc("mark_batch_as_expired", {
      p_store_id: storeId,
      p_batch_id: batchId,
    });

    router.refresh();
  };

  return (
    <div className="rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="px-3 py-2 text-left">Producto</th>
            <th className="px-3 py-2 text-left">Vencimiento</th>
            <th className="px-3 py-2 text-right">Cantidad</th>
            <th className="px-3 py-2 text-right">Acción</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.batch_id} className="border-t">
              <td className="px-3 py-2">
                <div className="font-medium">{it.product_name}</div>
                <div className="text-xs opacity-70">
                  Lote {it.batch_id.slice(0, 8)}
                </div>
              </td>
              <td className="px-3 py-2">{it.expiration_date}</td>
              <td className="px-3 py-2 text-right font-semibold">
                {it.quantity}
              </td>
              <td className="px-3 py-2 text-right">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleExpire(it.batch_id)}
                >
                  Enviar a merma
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
