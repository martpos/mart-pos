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
import { useTranslation } from "react-i18next";

export function AddStockDialog({ product, open, onOpenChange }: any) {
  const { t } = useTranslation("store-products");
  const [qty, setQty] = useState<number>(0);
  const [cost, setCost] = useState<number>(product.cost_price ?? 0);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  async function handleAddStock() {
    if (qty <= 0) {
      toast.error(t("add_stock.toasts.qty_error"));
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
        toast.error(t("add_stock.toasts.error", { message: error.message }));
        return;
      }

      toast.success(t("add_stock.toasts.success"));
      router.refresh();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(t("add_stock.toasts.unexpected", { message: err.message }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("add_stock.title")}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {t("add_stock.description")}
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="qty">{t("add_stock.labels.qty")}</Label>
            <Input
              id="qty"
              type="number"
              min={1}
              step={1}
              placeholder={t("add_stock.placeholders.qty")}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="cost">{t("add_stock.labels.cost")}</Label>
            <Input
              id="cost"
              type="number"
              min={0}
              step="0.01"
              placeholder={t("add_stock.placeholders.cost")}
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
            />
          </div>

          <Button
            onClick={handleAddStock}
            disabled={loading || qty <= 0 || cost < 0}
            className="w-full"
          >
            {loading
              ? t("add_stock.buttons.saving")
              : t("add_stock.buttons.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
