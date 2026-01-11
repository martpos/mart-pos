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

interface ProgressFirstSaleModalProps {
  lastSaleDate: string;
  storeId?: string;
}

export function ProgressFirstSaleModal({
  lastSaleDate,
  storeId,
}: ProgressFirstSaleModalProps) {
  const [open, setOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);
  const router = useRouter();

  const firstSaleShown = useOnboardingStore((s) => s.firstSaleShown);
  const setModalShown = useOnboardingStore((s) => s.setModalShown);

  useEffect(() => {
    if (!lastSaleDate) return;

    const lastSaleTime = new Date(lastSaleDate).getTime();
    const now = Date.now();

    if (now - lastSaleTime <= 3000 && !firstSaleShown) {
      setOpen(true);
      setModalShown("firstSaleShown", true);
    }
  }, [lastSaleDate, firstSaleShown, setModalShown]);

  // Espera a que el modal se cierre antes de navegar
  useEffect(() => {
    if (!open && pendingRoute) {
      router.push(pendingRoute);
      setPendingRoute(null);
    }
  }, [open, pendingRoute, router]);

  const handleAddProduct = () => {
    if (storeId) {
      setPendingRoute(`/stores/${storeId}/products?create=true`);
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="sm:max-w-lg rounded-lg p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Primera venta registrada
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-center">
            Acabas de completar tu primera venta en MartPOS. Este es el mismo
            flujo que usarás todos los días en tu negocio. El siguiente paso es
            agregar más productos reales a tu catálogo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleAddProduct} asChild>
            <Button>Agregar otro producto</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
