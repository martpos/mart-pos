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
import { IconCopy } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

interface CreateProductInSandboxModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending?: boolean;
}

export function CreateProductInSandboxModal({
  product,
  onClose,
  onConfirm,
  isPending,
}: CreateProductInSandboxModalProps) {
  const { t } = useTranslation("app-store-products");

  return (
    <AlertDialog open={!!product} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-100">
        <AlertDialogHeader>
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-full bg-muted p-2 text-foreground">
              <IconCopy size={24} />
            </div>
            <AlertDialogTitle>{t("createInSandbox.title")}</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-balance">
            {t("createInSandbox.descriptionPrefix")}{" "}
            <span className="font-bold text-foreground">{product?.name}</span>.{" "}
            {t("createInSandbox.descriptionSuffix")}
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
          >
            {isPending ? t("actions.processing") : t("createInSandbox.confirm")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
