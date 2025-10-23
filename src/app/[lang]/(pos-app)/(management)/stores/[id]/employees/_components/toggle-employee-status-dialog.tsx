"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

export function ToggleEmployeeStatusDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleConfirm = () => {
    startTransition(async () => {
      const { error } = await supabase.rpc("toggle_employee_status", {
        p_employee_id: employee.id,
      });

      if (error) {
        toast.error("Error al actualizar estado", {
          description: error.message,
        });
      } else {
        toast.success(
          employee.is_active
            ? "Empleado desactivado correctamente"
            : "Empleado activado correctamente"
        );
        router.refresh();
        onOpenChange(false);
      }
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {employee.is_active ? "Desactivar empleado" : "Activar empleado"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {employee.is_active
              ? "¿Seguro que deseas desactivar este empleado? No podrá acceder al sistema hasta ser reactivado."
              : "¿Seguro que deseas activar nuevamente este empleado?"}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isPending}
            className={employee.is_active ? "bg-red-600 hover:bg-red-700" : ""}
          >
            {isPending
              ? "Procesando..."
              : employee.is_active
                ? "Desactivar"
                : "Activar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
