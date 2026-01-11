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

interface ProgressFirstSaleModalProps {
  lastSaleDate: string;
  storeId?: string;
}

export function ProgressFirstSaleModal({
  lastSaleDate,
  storeId,
}: ProgressFirstSaleModalProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!lastSaleDate) return;

    const lastSaleTime = new Date(lastSaleDate).getTime();
    const now = Date.now();

    if (now - lastSaleTime <= 3000) {
      setOpen(true);
    }
  }, [lastSaleDate]);

  const handleAddProduct = () => {
    setOpen(false);
    if (storeId) router.push(`/stores/${storeId}/products?create=true`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg rounded-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-center">
            ¡Felicidades por tu primera venta!
          </DialogTitle>
          <DialogDescription className="mt-2 text-center">
            Has dado el primer gran paso para hacer crecer tu negocio. ¿Quieres
            agregar un producto más para ampliar tu catálogo?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleAddProduct}>Agregar un producto más</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
