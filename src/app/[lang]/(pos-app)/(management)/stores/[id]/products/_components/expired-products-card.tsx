import Link from "next/link";
import { IconAlertCircle } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

type ExpiredItem = {
  batch_id: string;
  product_id: string;
  product_name: string;
  expiration_date: string;
  quantity: number;
};

export function ExpiredProductsCard({
  storeId,
  items,
}: {
  storeId: string;
  items: ExpiredItem[];
}) {
  return (
    <div className="border border-red-300 rounded-lg p-4 bg-red-50 dark:bg-red-950/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <div className="mt-0.5">
            <IconAlertCircle className="h-5 w-5 text-red-700 dark:text-red-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-red-800 dark:text-red-300">
              Productos vencidos
            </p>
            <p className="text-sm opacity-90">
              Estos productos ya no pueden venderse y deben enviarse a merma.
            </p>
          </div>
        </div>

        <Button asChild size="sm" variant="destructive">
          <Link href={`/stores/${storeId}/products/expired`}>
            Revisar vencidos
          </Link>
        </Button>
      </div>

      <div className="mt-3 grid gap-2">
        {items.slice(0, 5).map((it) => (
          <div
            key={it.batch_id}
            className="flex items-center justify-between rounded-md border bg-background px-3 py-2"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{it.product_name}</p>
              <p className="text-xs opacity-80">
                Venció: {it.expiration_date} · Lote: {it.batch_id.slice(0, 8)}
              </p>
            </div>
            <div className="text-sm font-semibold tabular-nums text-red-600">
              {it.quantity}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
