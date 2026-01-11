"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import i18nConfig from "@/i18n-config";
import { useCurrentLocale } from "next-i18n-router/client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface ProgressProductModalProps {
  productsCompleted: number;
  lastProductDate: string;
}

export function ProgressProductModal({
  productsCompleted,
  lastProductDate,
}: ProgressProductModalProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const lang = useCurrentLocale(i18nConfig);

  const checkoutUrl = React.useMemo(() => {
    return `/${lang}/checkout`;
  }, [lang]);

  const getTitle = () => {
    if (productsCompleted === 1)
      return "¡Felicidades por tu primer producto creado!";
    if (productsCompleted === 2)
      return "¡Genial! Has agregado tu segundo producto";
    return "¡Continúa!";
  };

  const getDescription = () => {
    if (productsCompleted === 1)
      return "Has creado tu primer producto. Ahora puedes agregar otro para completar tu tienda.";
    if (productsCompleted === 2)
      return "Has agregado tu segundo producto. ¿Listo para hacer tu primera venta?";
    return "Sigue completando tus tareas para configurar tu tienda.";
  };

  const getButtonLabel = () => {
    if (productsCompleted === 1) return "Ir a realizar venta";
    if (productsCompleted === 2) return "Ir a realizar venta";
    return "Continuar";
  };

  useEffect(() => {
    if (!lastProductDate) return;

    const lastProductTime = new Date(lastProductDate).getTime();
    const now = Date.now();

    // Abrir modal solo si es primer o segundo producto creado y fue reciente
    if (
      (productsCompleted === 1 || productsCompleted === 2) &&
      now - lastProductTime <= 3000
    ) {
      setOpen(true);
    }
  }, [lastProductDate, productsCompleted]);

  const handleAction = () => {
    setOpen(false);
    router.push(checkoutUrl);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg   rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">{getTitle()}</DialogTitle>
          <DialogDescription className="mt-2 text-center  ">
            {getDescription()}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleAction}>{getButtonLabel()}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
