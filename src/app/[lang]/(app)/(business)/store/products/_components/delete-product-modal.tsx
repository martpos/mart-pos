"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Product } from "@/hooks/pos/use-products";
import { IconAlertTriangle } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

interface DeleteProductModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending?: boolean;
}

export function DeleteProductModal({
  product,
  onClose,
  onConfirm,
  isPending,
}: DeleteProductModalProps) {
  const { t } = useTranslation("app-store-products");

  return (
    <AlertDialog open={!!product} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-100">
        <AlertDialogHeader>
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-full bg-destructive/10 p-2 text-destructive">
              <IconAlertTriangle size={24} />
            </div>
            <AlertDialogTitle>{t("deleteProduct.title")}</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-balance">
            {t("deleteProduct.descriptionPrefix")}{" "}
            <span className="font-bold text-foreground">{product?.name}</span>.{" "}
            {t("deleteProduct.descriptionSuffix")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel disabled={isPending}>
            {t("actions.cancel")}
          </AlertDialogCancel>
          <Button
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
            disabled={isPending}
            variant="destructive"
          >
            {isPending ? t("actions.processing") : t("deleteProduct.confirm")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
