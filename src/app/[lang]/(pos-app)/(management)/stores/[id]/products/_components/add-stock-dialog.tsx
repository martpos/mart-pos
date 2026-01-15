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
import { useUserActionLogStore } from "@/hooks/use-user-action-log-store";

export function AddStockDialog({ product, open, onOpenChange }: any) {
  const { t } = useTranslation("store-products");
  const supabase = createClient();
  const router = useRouter();

  const [qty, setQty] = useState<number>(0);
  const [cost, setCost] = useState<number>(product.cost_price ?? 0);
  const [expirationDate, setExpirationDate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const { trackUserAction } = useUserActionLogStore();

  const hasExpiration = product.has_expiration === true;

  async function handleAddStock() {
    if (qty <= 0) {
      toast.error(t("add_stock.toasts.qty_error"));
      return;
    }

    if (hasExpiration && !expirationDate) {
      toast.error(t("add_stock.toasts.expiration_required"));
      return;
    }

    try {
      setLoading(true);

      const { error } = hasExpiration
        ? await supabase.rpc("add_stock_with_expiration", {
            p_store: product.store_id,
            p_product: product.id,
            p_qty: qty,
            p_expiration_date: expirationDate,
            p_cost: cost,
          })
        : await supabase.rpc("add_stock", {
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
      await trackUserAction("add_stock", { product_id: product.id });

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
          {/* Cantidad */}
          <div className="space-y-1">
            <Label htmlFor="qty">{t("add_stock.labels.qty")}</Label>
            <Input
              id="qty"
              type="number"
              min={1}
              step={1}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            />
          </div>

          {/* Fecha de vencimiento */}
          {hasExpiration && (
            <div className="space-y-1">
              <Label htmlFor="expiration">
                {t("add_stock.labels.expiration")}
              </Label>
              <Input
                id="expiration"
                type="date"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
              />
            </div>
          )}

          {/* Costo */}
          <div className="space-y-1">
            <Label htmlFor="cost">{t("add_stock.labels.cost")}</Label>
            <Input
              id="cost"
              type="number"
              min={0}
              step="0.01"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
            />
          </div>

          <Button
            onClick={handleAddStock}
            disabled={
              loading ||
              qty <= 0 ||
              cost < 0 ||
              (hasExpiration && !expirationDate)
            }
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
