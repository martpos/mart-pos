"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useOnboardingStore } from "@/hooks/use-onboarding";

interface FirstProductModalProps {
  lastProductDate: string;
  productsCompleted: number;
}

export function FirstProductModal({
  lastProductDate,
  productsCompleted,
}: FirstProductModalProps) {
  const [open, setOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);
  const router = useRouter();
  const lang = useCurrentLocale(i18nConfig);

  const firstProductShown = useOnboardingStore((s) => s.firstProductShown);
  const setModalShown = useOnboardingStore((s) => s.setModalShown);

  const checkoutUrl = React.useMemo(() => `/${lang}/checkout`, [lang]);

  useEffect(() => {
    if (!lastProductDate) return;

    const lastProductTime = new Date(lastProductDate).getTime();
    const now = Date.now();

    if (
      productsCompleted === 1 &&
      !firstProductShown &&
      now - lastProductTime <= 3000
    ) {
      setOpen(true);
      setModalShown("firstProductShown", true);
    }
  }, [lastProductDate, productsCompleted, firstProductShown, setModalShown]);

  // Navegar solo después de cerrar el modal
  useEffect(() => {
    if (!open && pendingRoute) {
      router.push(pendingRoute);
      setPendingRoute(null);
    }
  }, [open, pendingRoute, router]);

  const handleAction = () => {
    setPendingRoute(checkoutUrl);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">
            Primer producto creado
          </DialogTitle>
          <DialogDescription className="mt-2 text-center">
            Ya tienes un producto listo. Agrega uno más para comenzar a vender
            en un escenario real.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleAction}>Ir al punto de venta</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
