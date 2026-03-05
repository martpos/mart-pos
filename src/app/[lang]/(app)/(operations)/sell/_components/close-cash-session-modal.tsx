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
import { closeCashSessionPOSAction } from "@/pos/actions/cash_register/close-cash-session";
import { toast } from "sonner";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import { usePOSSession } from "@/pos/hooks/use-pos-session";

export function CloseCashSessionModal({
  open,
  onOpenChange,
  storeId,
  cashRegisterId,
  sessionId,
  requirePin,
  onClosed,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  storeId: string;
  cashRegisterId: string;
  sessionId: string | null;
  requirePin: boolean;
  onClosed: () => void;
}) {
  const [closingCash, setClosingCash] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const { setSession } = useCashRegisterStore();
  const { currentEmployee } = usePOSSession();

  const handleSubmit = async () => {
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }

    if (!sessionId) {
      toast.error("No hay sesion activa para cerrar");
      return;
    }
    const value = Number(closingCash);
    if (!Number.isFinite(value) || value < 0) {
      toast.error("El efectivo de cierre debe ser valido");
      return;
    }
    if (requirePin && pin.length < 4) {
      toast.error("El PIN es obligatorio");
      return;
    }

    setLoading(true);
    const { error } = await closeCashSessionPOSAction({
      sessionId,
      closingCash: value,
      pin: requirePin ? pin : null,
      actorEmployeeId: currentEmployee.id,
    });
    setLoading(false);

    if (error) {
      toast.error("No se pudo cerrar la caja");
      return;
    }

    // Optimistic: marcar caja cerrada
    setSession(storeId, cashRegisterId, "closed", null);

    setClosingCash("");
    setPin("");
    onOpenChange(false);
    onClosed();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Cerrar caja</DialogTitle>
          <DialogDescription>
            Ingresa el efectivo final para cerrar la caja.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            type="number"
            min={0}
            step="0.01"
            placeholder="Efectivo de cierre"
            value={closingCash}
            onChange={(e) => setClosingCash(e.target.value)}
          />

          {currentEmployee?.requieres_pin_cash_register && (
            <div>
              <div className="text-sm text-muted-foreground mb-2">PIN</div>
              <InputOTP maxLength={4} value={pin} onChange={setPin}>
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
            onClick={handleSubmit}
            disabled={loading || !sessionId}
            className="bg-destructive text-destructive-foreground"
          >
            {loading ? "Cerrando..." : "Cerrar caja"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
