"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { createClient } from "@/lib/supabase/client";
import { IconLoader } from "@tabler/icons-react";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { getError } from "@/lib/errors"; // <<<<<< IMPORTANTE

export function AddStockModal({
  open,
  onOpenChange,
  product,
  storeId,
  cashRegisterId,
  requirePin,
  onStockUpdated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product: { id: string; name: string };
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean;
  onStockUpdated?: (newStock: number) => void;
}) {
  const [units, setUnits] = useState<number>(3);
  const [pin, setPin] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const [, setSearch] = useQueryState("search");
  const [, setAutoSearch] = useQueryState("auto-search");

  const { t, i18n } = useTranslation("checkout", {
    keyPrefix: "addStockModal",
  });
  const lang = i18n.language;

  async function handleConfirm() {
    try {
      setLoading(true);

      const { data, error } = await supabase.rpc("add_product_stock", {
        p_cash_register_id: cashRegisterId,
        p_pin: requirePin ? pin : null,
        p_product_id: product.id,
        p_store_id: storeId,
        p_units: units,
      });

      /* ----------------------------------------
         ✨ Manejo semántico del error
      ---------------------------------------- */
      if (error) {
        const err = getError(error.message, lang);
        toast.error(err.title, { description: err.detail });
        setLoading(false);
        return;
      }

      toast.success(t("success", { units }));

      onOpenChange(false);
      setPin("");

      // Rebuscar el producto automáticamente
      setSearch(data.product.name);
      setAutoSearch("on");

      if (onStockUpdated && data?.new_stock !== undefined) {
        onStockUpdated(Number(data.new_stock));
      }
    } catch (err: any) {
      /* ----------------------------------------
         ✨ Error inesperado
      ---------------------------------------- */
      const e = getError(err.message, lang);
      toast.error(e.title, { description: e.detail });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description")} <b>{product.name}</b>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{t("quickUnits")}</p>

          <div className="flex gap-2">
            {[3, 5, 10].map((u) => (
              <Button
                key={u}
                variant={units === u ? "default" : "outline"}
                onClick={() => setUnits(u)}
              >
                +{u}
              </Button>
            ))}
          </div>

          {requirePin && (
            <div className="mt-2">
              <p className="text-sm mb-2 text-muted-foreground">
                {t("pinLabel")}
              </p>

              <InputOTP
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={setPin}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            </div>
          )}
        </div>

        <DialogFooter className="pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>

          <Button
            onClick={handleConfirm}
            disabled={loading || (requirePin && pin.length < 4)}
          >
            {loading ? (
              <>
                <IconLoader className="h-4 w-4 animate-spin mr-2" />
                {t("sending")}
              </>
            ) : (
              t("confirm")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
