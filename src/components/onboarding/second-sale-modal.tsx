"use client";
import { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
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

  // Esperar a que el modal cierre antes de navegar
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
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="sm:max-w-lg rounded-lg p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Segunda venta realizada
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-center">
            Ya estás usando MartPOS en un flujo real de ventas. Puedes seguir
            agregando productos o continuar vendiendo. Cuando lo desees, cierra
            la caja para ver el resultado de tu turno.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleCloseCash} asChild>
            <Button>Cerrar caja</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
