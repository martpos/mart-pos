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
import { Loader2 } from "lucide-react";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { toast } from "sonner";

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

      if (error) throw error;

      toast.success(`Stock actualizado: +${units} unidades`);
      onOpenChange(false);
      setPin("");
      setSearch(data.product.name);
      setAutoSearch("on");

      if (onStockUpdated && data?.new_stock !== undefined) {
        onStockUpdated(Number(data.new_stock));
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message || "Error al actualizar stock");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Agregar stock</DialogTitle>
          <DialogDescription>
            Agregar unidades al producto <b>{product.name}</b>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Unidades rápidas:</p>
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
                PIN de la caja registradora:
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
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={loading || (requirePin && pin.length < 4)}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Enviando…
              </>
            ) : (
              "Confirmar"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
