"use client";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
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

    // Solo mostrar para el segundo producto y si no se ha mostrado antes
    if (
      productsCompleted === 2 &&
      !secondProductShown &&
      now - lastProductTime <= 3000
    ) {
      setOpen(true);
      setModalShown("secondProductShown", true);
    }
  }, [lastProductDate, productsCompleted, secondProductShown, setModalShown]);

  // Espera a que el modal se cierre antes de navegar
  useEffect(() => {
    if (!open && pendingRoute) {
      router.push(pendingRoute);
      setPendingRoute(null);
    }
  }, [open, pendingRoute, router]);

  const handleAction = () => {
    setPendingRoute(checkoutUrl); // Guardamos la ruta pendiente
    setOpen(false); // Cerramos primero el modal
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="sm:max-w-lg rounded-lg p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Segundo producto agregado
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-center">
            Tu tienda ya tiene productos. El siguiente paso es realizar tu
            primera venta.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleAction} asChild>
            <Button>Realizar una venta</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
