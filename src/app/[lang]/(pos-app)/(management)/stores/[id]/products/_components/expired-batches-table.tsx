"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("store-products");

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
            <th className="px-3 py-2 text-left">
              {t("expiredTable.headers.product")}
            </th>
            <th className="px-3 py-2 text-left">
              {t("expiredTable.headers.expiration")}
            </th>
            <th className="px-3 py-2 text-right">
              {t("expiredTable.headers.quantity")}
            </th>
            <th className="px-3 py-2 text-right">
              {t("expiredTable.headers.action")}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.batch_id} className="border-t">
              <td className="px-3 py-2">
                <div className="font-medium">{it.product_name}</div>
                <div className="text-xs opacity-70">
                  {t("expiredTable.labels.batch")} {it.batch_id.slice(0, 8)}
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
                  {t("expiredTable.buttons.send_to_waste")}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
