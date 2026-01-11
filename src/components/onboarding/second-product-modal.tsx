"use client";
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { useRouter } from "next/navigation";
import { useOnboardingStore } from "@/hooks/use-onboarding";

interface SecondProductModalProps {
  lastProductDate: string;
  productsCompleted: number;
}

export function SecondProductModal({
  lastProductDate,
  productsCompleted,
}: SecondProductModalProps) {
  const [open, setOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);

  const router = useRouter();
  const lang = useCurrentLocale(i18nConfig);

  const secondProductShown = useOnboardingStore((s) => s.secondProductShown);
  const setModalShown = useOnboardingStore((s) => s.setModalShown);

  const checkoutUrl = React.useMemo(() => `/${lang}/checkout`, [lang]);

  useEffect(() => {
    if (!lastProductDate) return;

    const lastProductTime = new Date(lastProductDate).getTime();
    const now = Date.now();

    if (
      productsCompleted === 2 &&
      !secondProductShown &&
      now - lastProductTime <= 3000
    ) {
      setOpen(true);
      setModalShown("secondProductShown", true);
    }
  }, [lastProductDate, productsCompleted, secondProductShown, setModalShown]);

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
            Segundo producto agregado
          </DialogTitle>
          <DialogDescription className="mt-2 text-center">
            Tu tienda ya tiene productos. El siguiente paso es realizar tu
            primera venta.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleAction}>Realizar una venta</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
