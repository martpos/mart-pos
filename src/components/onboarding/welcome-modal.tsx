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
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { useRouter } from "next/navigation";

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
  const storeId = useCheckoutStore((s) => s.storeId);
  const lang = useCurrentLocale(i18nConfig);
  const router = useRouter();

  const storeUrl = React.useMemo(() => {
    if (storeId) {
      return `/${lang}/stores/${storeId}/products?create=true`;
    }
    return `/${lang}/stores`;
  }, [storeId, lang]);

  useEffect(() => {
    if (
      !loading &&
      productsCompleted === 0 &&
      salesCompleted === 0 &&
      closedCashCompleted === 0
    ) {
      setOpen(true);
    }
  }, [productsCompleted, salesCompleted, closedCashCompleted, loading]);

  const handleStart = () => {
    setOpen(false);
    router.push(storeUrl);
  };

  if (loading) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg   rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">
            ¡Bienvenido a MartPOS!
          </DialogTitle>
          <DialogDescription className="mt-2 text-center  ">
            Estamos emocionados de que comiences. Tu primera tarea será agregar
            un producto y hacer tu primera venta. ¡Vamos a empezar!
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleStart}>¡Vamos a empezar!</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
