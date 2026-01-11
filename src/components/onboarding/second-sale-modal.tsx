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
import { useOnboardingStore } from "@/hooks/use-onboarding";

interface ProgressSecondSaleModalProps {
  salesCompleted: number;
  lastSaleDate: string;
}

export function ProgressSecondSaleModal({
  salesCompleted,
  lastSaleDate,
}: ProgressSecondSaleModalProps) {
  const [open, setOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);

  const router = useRouter();
  const secondSaleShown = useOnboardingStore((s) => s.secondSaleShown);
  const setModalShown = useOnboardingStore((s) => s.setModalShown);

  useEffect(() => {
    if (!lastSaleDate) return;

    const lastSaleTime = new Date(lastSaleDate).getTime();
    const now = Date.now();

    if (
      salesCompleted === 2 &&
      now - lastSaleTime <= 3000 &&
      !secondSaleShown
    ) {
      setOpen(true);
      setModalShown("secondSaleShown", true);
    }
  }, [lastSaleDate, salesCompleted, secondSaleShown, setModalShown]);

  // Navegar solo después de cerrar el modal
  useEffect(() => {
    if (!open && pendingRoute) {
      router.push(pendingRoute);
      setPendingRoute(null);
    }
  }, [open, pendingRoute, router]);

  const handleCloseCash = () => {
    setPendingRoute("?closedCash=true");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">
            Segunda venta realizada
          </DialogTitle>
          <DialogDescription className="mt-2 text-center">
            Ya estás usando MartPOS en un flujo real de ventas. Puedes seguir
            agregando productos o continuar vendiendo. Cuando lo desees, cierra
            la caja para ver el resultado de tu turno.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleCloseCash}>Cerrar caja</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
