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
import { Button } from "@/components/ui/button";
import { Product } from "@/pos/hooks/use-products";
import { IconAlertTriangle } from "@tabler/icons-react";

interface ToggleStatusModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending?: boolean;
}

export function ToggleStatusModal({
  product,
  onClose,
  onConfirm,
  isPending,
}: ToggleStatusModalProps) {
  return (
    <AlertDialog open={!!product} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-[400px]">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-destructive/10 rounded-full text-destructive">
              <IconAlertTriangle size={24} />
            </div>
            <AlertDialogTitle>¿Desactivar producto?</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-balance">
            El producto{" "}
            <span className="font-bold text-foreground">{product?.name}</span>{" "}
            ya no se mostrará en el punto de venta.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <Button
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isPending}
            variant={"destructive"}
          >
            {isPending ? "Procesando..." : "Sí, desactivar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
