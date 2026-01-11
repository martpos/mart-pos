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

    // Solo mostrar si es el primer producto y no se ha mostrado antes
    if (
      productsCompleted === 1 &&
      !firstProductShown &&
      now - lastProductTime <= 3000
    ) {
      setOpen(true);
      setModalShown("firstProductShown", true);
    }
  }, [lastProductDate, productsCompleted, firstProductShown, setModalShown]);

  // Navegar solo cuando el modal ya está cerrado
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
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="sm:max-w-lg rounded-lg p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Primer producto creado
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-center">
            Ya tienes un producto listo. Agrega uno más para comenzar a vender
            en un escenario real.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleAction} asChild>
            <Button>Ir al punto de venta</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
