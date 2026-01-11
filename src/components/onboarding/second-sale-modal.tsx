"use client";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ProgressSecondSaleModalProps {
  salesCompleted: number;
  salesTotal: number;
  lastSaleDate: string;
}

export function ProgressSecondSaleModal({
  salesCompleted,
  lastSaleDate,
}: ProgressSecondSaleModalProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!lastSaleDate) return;

    const lastSaleTime = new Date(lastSaleDate).getTime();
    const now = Date.now();

    if (salesCompleted === 2 && now - lastSaleTime <= 3000) {
      setOpen(true);
    }
  }, [lastSaleDate, salesCompleted]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg   rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">¡Genial!</DialogTitle>
          <DialogDescription className="mt-2 text-center">
            Has hecho tu segunda venta. Ahora explora MartPOS y sigue creando
            productos a tu ritmo. Puedes cerrar la caja registradoras cuando
            quieras.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            onClick={() => {
              setOpen(false);
              router.push("?closedCash=true");
            }}
          >
            Continuar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
