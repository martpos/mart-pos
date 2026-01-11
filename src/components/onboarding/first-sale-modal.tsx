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

  // Navegar solo después de cerrar el modal
  useEffect(() => {
    if (!open && pendingRoute) {
      router.push(pendingRoute);
      setPendingRoute(null);
    }
  }, [open, pendingRoute, router]);

  const handleAddProduct = () => {
    if (storeId) {
      setPendingRoute(`/stores/${storeId}/products?create=true`);
      setOpen(false); // Cerramos el modal primero
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">
            Primera venta registrada
          </DialogTitle>
          <DialogDescription className="mt-2 text-center">
            Acabas de completar tu primera venta en MartPOS. Este es el mismo
            flujo que usarás todos los días en tu negocio. El siguiente paso es
            agregar más productos reales a tu catálogo.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleAddProduct}>Agregar otro producto</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
