"use client";

import React, { useEffect, useState } from "react";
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
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { useRouter } from "next/navigation";
import { useOnboardingStore } from "@/hooks/use-onboarding";

interface ProgressCashClosedModalProps {
  closedCashCompleted: number;
  lastCashClosedDate: string;
}

export function ProgressCashClosedModal({
  closedCashCompleted,
  lastCashClosedDate,
}: ProgressCashClosedModalProps) {
  const [open, setOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);
  const storeId = useCheckoutStore((s) => s.storeId);
  const lang = useCurrentLocale(i18nConfig);
  const router = useRouter();

  const cashClosedShown = useOnboardingStore((s) => s.cashClosedShown);
  const setModalShown = useOnboardingStore((s) => s.setModalShown);

  const storeUrl = React.useMemo(() => {
    if (storeId) {
      return `/${lang}/stores/${storeId}`;
    }
    return `/${lang}/stores`;
  }, [storeId, lang]);

  useEffect(() => {
    if (!lastCashClosedDate) return;

    const lastClosedTime = new Date(lastCashClosedDate).getTime();
    const now = Date.now();

    if (
      closedCashCompleted === 1 &&
      now - lastClosedTime <= 3000 &&
      !cashClosedShown
    ) {
      setOpen(true);
      setModalShown("cashClosedShown", true);
    }
  }, [lastCashClosedDate, closedCashCompleted, cashClosedShown, setModalShown]);

  // Navegar solo después de cerrar el modal
  useEffect(() => {
    if (!open && pendingRoute) {
      router.push(pendingRoute);
      setPendingRoute(null);
    }
  }, [open, pendingRoute, router]);

  const handleGoToStore = () => {
    setPendingRoute(storeUrl);
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="sm:max-w-lg rounded-lg p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Caja cerrada correctamente
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-center">
            Acabas de cerrar la caja, tal como lo harías al final de un turno
            real. Desde aquí puedes revisar los resultados del día y seguir
            gestionando tu tienda en MartPOS.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleGoToStore} asChild>
            <Button>Ir a la tienda</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
