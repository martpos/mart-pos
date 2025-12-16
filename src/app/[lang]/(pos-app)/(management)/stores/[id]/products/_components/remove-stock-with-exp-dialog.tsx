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

export function RemoveStockWithExpDialog({ storeId, open, onOpenChange }: any) {
  const { t } = useTranslation("store-products");
  const supabase = createClient();
  const router = useRouter();

  const [batches, setBatches] = useState<any[]>([]);
  const [batchId, setBatchId] = useState("");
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
    if (!batchId || !qty) {
      alert(t("removeStockWithExp.errors.required"));
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.rpc("remove_stock_with_exp", {
        p_store_id: storeId,
        p_batch_id: batchId,
        p_qty: Number(qty),
        p_reason: reason,
      });

      if (error) throw error;

      router.refresh();
      onOpenChange(false);
    } catch (err: any) {
      alert(
        t("removeStockWithExp.errors.unexpected", {
          message: err.message,
        })
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("removeStockWithExp.title")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Batch */}
          <div>
            <Label>{t("removeStockWithExp.fields.batch")}</Label>
            <select
              className="w-full border rounded-md p-2"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
            >
              <option value="">
                {t("removeStockWithExp.placeholders.batch")}
              </option>

              {batches.map((b) => (
                <option key={b.batch_id} value={b.batch_id}>
                  {b.expiration_date} · {b.quantity}{" "}
                  {t("removeStockWithExp.units")}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <Label>{t("removeStockWithExp.fields.qty")}</Label>
            <Input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>

          {/* Reason */}
          <div>
            <Label>{t("removeStockWithExp.fields.reason")}</Label>
            <select
              className="w-full border rounded-md p-2"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              <option value="damaged">
                {t("removeStockWithExp.reasons.damaged")}
              </option>
              <option value="lost">
                {t("removeStockWithExp.reasons.lost")}
              </option>
              <option value="manual_adjust">
                {t("removeStockWithExp.reasons.manual_adjust")}
              </option>
            </select>
          </div>

          <Button
            variant="destructive"
            onClick={handleRemove}
            disabled={!batchId || !qty || loading}
            className="w-full"
          >
            {loading
              ? t("removeStockWithExp.buttons.processing")
              : t("removeStockWithExp.buttons.submit")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
