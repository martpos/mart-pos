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

interface ProgressCashClosedModalProps {
  closedCashCompleted: number;
  lastCashClosedDate: string;
}

export function ProgressCashClosedModal({
  closedCashCompleted,
  lastCashClosedDate,
}: ProgressCashClosedModalProps) {
  const [open, setOpen] = useState(false);
  const storeId = useCheckoutStore((s) => s.storeId);
  const lang = useCurrentLocale(i18nConfig);
  const router = useRouter();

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

    if (closedCashCompleted === 1 && now - lastClosedTime <= 3000) {
      setOpen(true);
    }
  }, [lastCashClosedDate, closedCashCompleted]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg   rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">¡Bien hecho!</DialogTitle>
          <DialogDescription className="mt-2 text-center">
            Has cerrado tu turno. Ahora puedes revisar cuánto has generado y
            seguir explorando MartPOS.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            onClick={() => {
              setOpen(false);
              router.push(storeUrl);
            }}
          >
            Continuar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
