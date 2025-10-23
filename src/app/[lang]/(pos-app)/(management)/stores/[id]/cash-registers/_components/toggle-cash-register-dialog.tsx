"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function ToggleCashRegisterDialog({
  register,
  open,
  onOpenChange,
}: {
  register: { id: string; name: string; is_active: boolean };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.rpc("toggle_cash_register_status", {
        p_cash_register_id: register.id,
        p_active: !register.is_active,
      });

      if (error) throw error;
      router.refresh();
      toast.success(`Caja ${register.is_active ? "desactivada" : "activada"}`);
      onOpenChange(false);
    } catch (err) {
      console.error("Error al cambiar estado de caja:", err);
      toast.error("Error al cambiar el estado de la caja", {
        description: (err as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {register.is_active ? "Desactivar caja" : "Activar caja"}
          </DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas{" "}
            {register.is_active ? "desactivar" : "activar"} la caja{" "}
            <strong>{register.name}</strong>?
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            variant={register.is_active ? "destructive" : "default"}
            onClick={handleToggle}
            disabled={loading}
          >
            {loading
              ? "Procesando..."
              : register.is_active
                ? "Desactivar"
                : "Activar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
