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

export function ReturnSaleDialog({
  saleId,
  storeId,
  cashRegisterId,
  open,
  onOpenChange,
  cash_register_name,
}: {
  saleId: string;
  storeId: string;
  cashRegisterId: string;
  open: boolean;
  cash_register_name: string;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();
  const [requiresPin, setRequiresPin] = useState(false);
  const [pin, setPin] = useState("");
  const router = useRouter();

  // 🔍 Cargar info del empleado actual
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

  const returnSale = () => {
    if (requiresPin && !pin.trim()) {
      toast.error("Debes ingresar el PIN para continuar");
      return;
    }

    startTransition(async () => {
      const { error } = await supabase.rpc("update_sale_status_secure", {
        p_store_id: storeId,
        p_sale_id: saleId,
        p_new_status: "returned",
        p_cash_register_id: cashRegisterId,
        p_pin: requiresPin ? pin : null,
      });

      if (error) {
        toast.error("Error al devolver factura", {
          description: error.message,
        });
      } else {
        toast.success("Factura marcada como devuelta");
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
          <DialogTitle>Devolver factura</DialogTitle>
          <DialogDescription>
            Esta acción marcará la factura como <strong>devuelta</strong>. Si el
            empleado tiene restricciones, se requerirá PIN de la caja
            <strong>{cash_register_name}</strong>.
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
          <Button onClick={returnSale} disabled={isPending}>
            {isPending ? "Procesando..." : "Confirmar devolución"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
