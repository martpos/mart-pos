"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconLoader, IconPackage } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function ViewStockDialog({
  product,
  open,
  onOpenChange,
}: {
  product: { id: string; name: string; store_id: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation("store-products");
  const supabase = createClient();
  const [stock, setStock] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const fetchStock = async () => {
      setLoading(true);
      const { data, error } = await supabase.rpc("get_stock", {
        p_store: product.store_id,
        p_product: product.id,
      });

      if (error) {
        console.error(error);
        alert(t("viewStock.error"));
        setStock(0);
      } else {
        setStock(data);
      }

      setLoading(false);
    };

    fetchStock();
  }, [open, product.id, product.store_id, supabase, t]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconPackage className="w-5 h-5 text-primary" />
            {t("viewStock.title")}
          </DialogTitle>
        </DialogHeader>

        <div className="text-center py-6">
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <IconLoader className="animate-spin h-6 w-6" />
              <span>{t("viewStock.loading")}</span>
            </div>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                {t("viewStock.product")}: <strong>{product.name}</strong>
              </p>
              <p className="text-3xl font-bold">
                {stock} {t("viewStock.units")}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
