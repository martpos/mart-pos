"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const ROLES = [
  { value: "admin", label: "Administrador" },
  { value: "cashier", label: "Cajero" },
];

export function ChangeRoleDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: {
    id: string;
    role: "admin" | "cashier";
    full_name?: string;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const [role, setRole] = useState(employee.role);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = () => {
    if (role === employee.role) {
      toast.info("El rol no ha cambiado.");
      return;
    }

    startTransition(async () => {
      const { error } = await supabase.rpc("update_employee_role", {
        p_employee_id: employee.id,
        p_role: role,
      });

      if (error) {
        toast.error("No se pudo actualizar el rol", {
          description: error.message,
        });
        return;
      }

      toast.success(
        `Rol actualizado a "${ROLES.find((r) => r.value === role)?.label}"`
      );
      router.refresh();
      onOpenChange(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Cambiar rol del empleado</DialogTitle>
          <DialogDescription>
            Solo los propietarios pueden cambiar el rol de un empleado.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Select value={role} onValueChange={(v) => setRole(v as any)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            onClick={handleSubmit}
            disabled={isPending || role === null}
            className="w-full"
          >
            {isPending ? "Actualizando..." : "Guardar cambios"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
