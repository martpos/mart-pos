"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { openCashSessionAction } from "@/pos/actions/cash_register/open-cash-session";
import { toast } from "sonner";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import { usePOSSession } from "@/pos/hooks/use-pos-session";

export function OpenCashSessionModal({
  open,
  onOpenChange,
  storeId,
  cashRegisterId,
  requirePin,
  onOpened,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean;
  onOpened: () => void;
}) {
  const [openingCash, setOpeningCash] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const { setSession } = useCashRegisterStore();
  const { currentEmployee } = usePOSSession();

  const handleSubmit = async () => {
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }

    const value = Number(openingCash);
    if (!Number.isFinite(value) || value < 0) {
      toast.error("El efectivo inicial debe ser un numero valido");
      return;
    }

    if (requirePin && pin.length < 4) {
      toast.error("El PIN es obligatorio");
      return;
    }

    console.log(pin);
    console.log(requirePin);

    setLoading(true);
    const { error } = await openCashSessionAction({
      cashRegisterId,
      openingCash: value,
      pin: requirePin ? pin : null,
      actorEmployeeId: currentEmployee.id,
    });
    setLoading(false);

    if (error) {
      toast.error("No se pudo abrir la caja");
      return;
    }

    // Optimistic: marcar caja abierta en cache local
    setSession(storeId, cashRegisterId, "open", null);

    setOpeningCash("");
    setPin("");
    onOpenChange(false);
    onOpened();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Abrir caja</DialogTitle>
          <DialogDescription>
            Ingresa el efectivo inicial para comenzar a vender.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            type="number"
            min={0}
            placeholder="Efectivo inicial"
            value={openingCash}
            onChange={(e) => setOpeningCash(e.target.value)}
          />

          {currentEmployee?.requieres_pin_cash_register && (
            <div>
              <div className="text-sm text-muted-foreground mb-2">PIN</div>
              <InputOTP
                maxLength={4}
                value={pin}
                onChange={(value) => setPin(value)}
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
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Abriendo..." : "Abrir caja"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
