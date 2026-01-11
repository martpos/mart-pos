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

interface WelcomeModalProps {
  productsCompleted: number;
  salesCompleted: number;
  closedCashCompleted: number;
  loading: boolean;
}

export function WelcomeModal({
  productsCompleted,
  salesCompleted,
  closedCashCompleted,
  loading,
}: WelcomeModalProps) {
  const [open, setOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);

  const storeId = useCheckoutStore((s) => s.storeId);
  const lang = useCurrentLocale(i18nConfig);
  const router = useRouter();

  const welcomeShown = useOnboardingStore((s) => s.welcomeShown);
  const setModalShown = useOnboardingStore((s) => s.setModalShown);

  const storeUrl = React.useMemo(() => {
    if (storeId) {
      return `/${lang}/stores/${storeId}/products?create=true`;
    }
    return `/${lang}/stores`;
  }, [storeId, lang]);

  // Mostrar modal si es la primera vez y no hay progreso
  useEffect(() => {
    if (
      !loading &&
      productsCompleted === 0 &&
      salesCompleted === 0 &&
      closedCashCompleted === 0 &&
      !welcomeShown
    ) {
      setOpen(true);
      setModalShown("welcomeShown", true);
    }
  }, [
    loading,
    productsCompleted,
    salesCompleted,
    closedCashCompleted,
    welcomeShown,
    setModalShown,
  ]);

  useEffect(() => {
    if (!open && pendingRoute) {
      router.push(pendingRoute);
      setPendingRoute(null);
    }
  }, [open, pendingRoute, router]);

  const handleStart = () => {
    setPendingRoute(storeUrl);
    setOpen(false);
  };

  if (loading) return null;

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="sm:max-w-lg rounded-lg p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Bienvenido a MartPOS
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-center">
            En pocos minutos podrás ver cómo MartPOS te ayuda a vender y
            controlar tu negocio. Empecemos agregando tu primer producto y
            realizando una venta.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={handleStart} asChild>
            <Button>Agregar mi primer producto</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
