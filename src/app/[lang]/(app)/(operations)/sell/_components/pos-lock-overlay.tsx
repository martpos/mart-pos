"use client";

import { useMemo, useState } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { usePOSSession } from "@/pos/hooks/use-pos-session";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export function POSLockOverlay({
  currentEmployee,
}: {
  currentEmployee?: { id?: string } | null;
}) {
  const { unlockWithPin } = usePOSSession();
  const [pin, setPin] = useState("");

  const canSubmit = useMemo(
    () => pin.length === 6 || pin.length === 4,
    [pin.length],
  );

  const handleUnlock = async () => {
    if (!canSubmit) {
      toast.error("Ingresa tu PIN");
      return;
    }

    const result = await unlockWithPin(pin);

    if (!result.ok) {
      if (result.reason === "NO_STORE") {
        toast.error("Selecciona una tienda", {
          description: "No hay una tienda activa para validar el PIN.",
        });
      } else if (result.reason === "NO_LOCAL_EMPLOYEES") {
        toast.error("Sin empleados locales", {
          description: "Espera a que se sincronice la lista de empleados.",
        });
      } else {
        toast.error("PIN incorrecto");
      }
      return;
    }

    setPin("");
  };

  const shouldShow = !currentEmployee;
  if (!shouldShow) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-background/95 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-xl border border-border/60 bg-card p-6">
        <div className="space-y-1">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Sesión bloqueada
          </div>
          <div className="text-lg font-semibold">Ingresa tu PIN</div>
          <p className="text-sm text-muted-foreground">
            Ingresa tu PIN para seleccionar empleado.
          </p>
        </div>

        <div className="mt-5 flex justify-center">
          <InputOTP maxLength={6} value={pin} onChange={setPin}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {KEYS.slice(0, 9).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() =>
                setPin((prev) => (prev.length < 6 ? prev + key : prev))
              }
              className="h-12 rounded-md border border-border/60 text-sm font-medium hover:bg-muted"
            >
              {key}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPin("")}
            className="h-12 rounded-md border border-border/60 text-xs font-medium text-muted-foreground hover:bg-muted"
          >
            Limpiar
          </button>
          <button
            type="button"
            onClick={() =>
              setPin((prev) => (prev.length < 6 ? prev + KEYS[9] : prev))
            }
            className="h-12 rounded-md border border-border/60 text-sm font-medium hover:bg-muted"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((prev) => prev.slice(0, -1))}
            className="h-12 rounded-md border border-border/60 text-xs font-medium text-muted-foreground hover:bg-muted"
          >
            Borrar
          </button>
        </div>

        <Button
          className={cn("mt-5 w-full", !canSubmit && "opacity-60")}
          onClick={handleUnlock}
          disabled={!canSubmit}
        >
          Desbloquear
        </Button>
      </div>
    </div>
  );
}
