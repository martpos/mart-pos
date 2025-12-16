"use client";

import { IconAlertTriangle } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

type ExpiringItem = {
  batch_id: string;
  product_id: string;
  product_name: string;
  expiration_date: string;
  quantity: number;
};

export function ExpiringProductsCard({
  days,
  items,
}: {
  storeId: string;
  days: number;
  items: ExpiringItem[];
}) {
  const { t } = useTranslation("store-products");

  return (
    <div className="border rounded-lg p-4 bg-amber-50/70 dark:bg-amber-950/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <div className="mt-0.5">
            <IconAlertTriangle className="h-5 w-5 text-amber-700 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-semibold">
              {t("expiringProducts.title", { days })}
            </p>
            <p className="text-sm opacity-90">
              {t("expiringProducts.description")}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-2">
        {items.map((it) => (
          <div
            key={it.batch_id}
            className="flex items-center justify-between rounded-md border bg-background px-3 py-2"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{it.product_name}</p>
              <p className="text-xs opacity-80">
                {t("expiringProducts.labels.expires")}: {it.expiration_date} ·{" "}
                {t("expiringProducts.labels.batch")}: {it.batch_id.slice(0, 8)}
              </p>
            </div>
            <div className="text-sm font-semibold tabular-nums">
              {it.quantity}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
