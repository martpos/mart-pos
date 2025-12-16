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
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { getError } from "@/lib/errors";
import { Input } from "@/components/ui/input";

export function AddStockModal({
  open,
  onOpenChange,
  product,
  requiredUnits,
  storeId,
  cashRegisterId,
  requirePin,
  onStockUpdated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product: {
    id: string;
    name: string;
    has_expiration: boolean;
    stock: number;
  };
  requiredUnits: number;
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean;
  onStockUpdated?: (newStock: number) => void;
}) {
  const supabase = createClient();

  const [units, setUnits] = useState<number>(3);
  const [pin, setPin] = useState("");
  const [expirationDate, setExpirationDate] = useState("");
  const [loading, setLoading] = useState(false);

  const isFEFO = product.has_expiration === true;
  const isEmergencyFEFO = isFEFO && product.stock <= 0;

  const [, setSearch] = useQueryState("search");
  const [, setAutoSearch] = useQueryState("auto-search");

  const { t, i18n } = useTranslation("checkout", {
    keyPrefix: "addStockModal",
  });
  const lang = i18n.language;

  /* ======================================================
     🔒 FEFO emergencia → cantidad EXACTA
  ====================================================== */
  useEffect(() => {
    if (isEmergencyFEFO) {
      setUnits(requiredUnits);
    }
  }, [isEmergencyFEFO, requiredUnits]);

  /* ======================================================
     ❌ BLOQUEO TOTAL FEFO NORMAL
  ====================================================== */
  if (isFEFO && !isEmergencyFEFO) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("blocked.title")}</DialogTitle>
            <DialogDescription>{t("blocked.fefo")}</DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  /* ======================================================
     🚀 CONFIRMAR
  ====================================================== */
  async function handleConfirm() {
    try {
      setLoading(true);

      // 🔐 Validaciones FEFO emergencia
      if (isEmergencyFEFO) {
        if (!expirationDate) {
          toast.error(t("errors.expiration_required"));
          return;
        }
        if (requirePin && pin.length < 4) {
          toast.error(t("errors.pin_required"));
          return;
        }
      }

      const { data, error } = isEmergencyFEFO
        ? await supabase.rpc("add_fefo_stock_emergency", {
            p_store_id: storeId,
            p_product_id: product.id,
            p_qty: units, // EXACTO
            p_expiration_date: expirationDate,
            p_cash_register_id: cashRegisterId,
            p_pin: requirePin ? pin : null,
          })
        : await supabase.rpc("add_product_stock", {
            p_cash_register_id: cashRegisterId,
            p_pin: requirePin ? pin : null,
            p_product_id: product.id,
            p_store_id: storeId,
            p_units: units,
          });

      if (error) {
        const err = getError(error.message, lang);
        toast.error(err.title, { description: err.detail });
        return;
      }

      toast.success(
        isEmergencyFEFO
          ? t("success_emergency", { units })
          : t("success", { units })
      );

      onOpenChange(false);
      setPin("");
      setExpirationDate("");

      setSearch(product.name);
      setAutoSearch("on");

      if (onStockUpdated && data?.new_stock !== undefined) {
        onStockUpdated(Number(data.new_stock));
      }
    } catch (err: any) {
      console.log(err);
      const e = getError(err.message, lang);
      toast.error(e.title, { description: e.detail });
    } finally {
      setLoading(false);
    }
  }

  /* ======================================================
     🧩 UI
  ====================================================== */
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
          {/* Cantidades rápidas (NO FEFO) */}
          {!isEmergencyFEFO && (
            <>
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
            </>
          )}

          {/* FEFO emergencia */}
          {isEmergencyFEFO && (
            <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm font-medium text-amber-700">
                {t("emergency.title")}
              </p>

              <p className="text-sm">{t("emergency.units", { units })}</p>

              <Input
                type="date"
                className="w-full rounded-md border px-3 py-2 text-sm"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
              />
            </div>
          )}

          {/* PIN */}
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
