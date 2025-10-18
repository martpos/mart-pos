"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function CancelSaleDialog({
  saleId,
  storeId,
  cashRegisterId,
  cashRegisterName,
  open,
  onOpenChange,
}: {
  saleId: string;
  storeId: string;
  cashRegisterId: string;
  cashRegisterName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();
  const [requiresPin, setRequiresPin] = useState(false);
  const [pin, setPin] = useState("");
  const router = useRouter();

  // Cargar si el empleado requiere PIN
  useEffect(() => {
    if (!open) return;

    const fetchEmployee = async () => {
      const { data, error } = await supabase.rpc("current_employee_in_store", {
        p_store_id: storeId,
      });

      if (error) {
        toast.error("No se pudo verificar el acceso", {
          description: error.message,
        });
        return;
      }

      setRequiresPin(data.requieres_pin_cash_register === true);
    };

    fetchEmployee();
  }, [open, supabase, storeId]);

  const cancelSale = () => {
    if (requiresPin && !pin.trim()) {
      toast.error("Debes ingresar el PIN para continuar");
      return;
    }

    startTransition(async () => {
      const { error } = await supabase.rpc("update_sale_status_secure", {
        p_store_id: storeId,
        p_sale_id: saleId,
        p_new_status: "canceled",
        p_cash_register_id: cashRegisterId,
        p_pin: requiresPin ? pin : null,
      });

      if (error) {
        toast.error("Error al cancelar la factura", {
          description: error.message,
        });
      } else {
        toast.success("Factura cancelada exitosamente");
        router.refresh();
        setPin("");
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Cancelar factura</DialogTitle>
          <DialogDescription>
            Esta acción marcará la factura como <strong>cancelada</strong>.{" "}
            {requiresPin && (
              <>
                Como el empleado requiere PIN, se solicitará el código de la
                caja <strong>{cashRegisterName}</strong>.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        {requiresPin && (
          <div className="mt-4 space-y-2">
            <label htmlFor="pin" className="text-sm font-medium">
              Ingresar PIN de caja
            </label>
            <Input
              id="pin"
              type="password"
              placeholder="PIN"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              autoFocus
              autoSave="off"
              maxLength={4}
              minLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              disabled={isPending}
            />
          </div>
        )}

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
          <Button
            variant="destructive"
            onClick={cancelSale}
            disabled={isPending}
          >
            {isPending ? "Cancelando..." : "Cancelar factura"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
