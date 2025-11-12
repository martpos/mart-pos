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
import { useTranslation } from "react-i18next";

export function RemoveStockDialog({ product, open, onOpenChange }: any) {
  const { t } = useTranslation("store-products");
  const [qty, setQty] = useState<string>("");
  const [reason, setReason] = useState("");
  const [stock, setStock] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    (async () => {
      const { data, error } = await supabase.rpc("get_stock", {
        p_store: product.store_id,
        p_product: product.id,
      });
      setStock(!error ? data : 0);
    })();
  }, [open, product.id, product.store_id, supabase]);

  async function handleRemoveStock() {
    try {
      setLoading(true);
      const quantity = Number(qty);

      if (isNaN(quantity) || quantity <= 0)
        return alert(t("removeStock.errors.invalidQty"));

      if (stock !== null && quantity > stock)
        return alert(t("removeStock.errors.exceedsStock", { stock }));

      const { error } = await supabase.rpc("remove_stock", {
        p_store: product.store_id,
        p_product: product.id,
        p_qty: quantity,
        p_reason: reason || "ajuste manual",
      });

      if (error) throw error;

      router.refresh();
      onOpenChange(false);
      setQty("");
      setReason("");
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
          <DialogTitle>{t("removeStock.title")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {t("removeStock.available")}:{" "}
            <span className="font-semibold">
              {stock === null
                ? t("removeStock.loading")
                : `${stock} ${t("removeStock.units")}`}
            </span>
          </div>

          <div>
            <Label htmlFor="qty">{t("removeStock.fields.qty")}</Label>
            <Input
              id="qty"
              type="number"
              value={qty}
              placeholder={t("removeStock.placeholders.qty")}
              onChange={(e) => {
                const val = e.target.value;
                if (Number(val) < 0) return;
                if (stock !== null && Number(val) > stock) return;
                setQty(val);
              }}
              min={1}
              max={stock ?? undefined}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {t("removeStock.notes.limit", { stock: stock ?? 0 })}
            </p>
          </div>

          <div>
            <Label htmlFor="reason">{t("removeStock.fields.reason")}</Label>
            <Input
              id="reason"
              type="text"
              placeholder={t("removeStock.placeholders.reason")}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {t("removeStock.notes.reason")}
            </p>
          </div>

          <Button
            variant="destructive"
            onClick={handleRemoveStock}
            disabled={loading || Number(qty) <= 0}
            className="w-full"
          >
            {loading
              ? t("removeStock.buttons.processing")
              : t("removeStock.buttons.remove")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
