"use client";

import {
  AlertDialog,
  AlertDialogAction,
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

interface ToggleStatusModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending?: boolean;
}

export function ToggleStatusModal({
  product,
  onClose,
  onConfirm,
  isPending,
}: ToggleStatusModalProps) {
  const { t } = useTranslation("app-store-products");
  const isActive = product?.status === "active";

  return (
    <AlertDialog open={!!product} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-100">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-destructive/10 rounded-full text-destructive">
              <IconAlertTriangle size={24} />
            </div>
            <AlertDialogTitle>
              {isActive
                ? t("toggleStatus.titleDeactivate")
                : t("toggleStatus.titleActivate")}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-balance">
            {isActive
              ? t("toggleStatus.descriptionDeactivatePrefix")
              : t("toggleStatus.descriptionActivatePrefix")}{" "}
            <span className="font-bold text-foreground">{product?.name}</span>{" "}
            {isActive
              ? t("toggleStatus.descriptionDeactivateSuffix")
              : t("toggleStatus.descriptionActivateSuffix")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel disabled={isPending}>
            {t("actions.cancel")}
          </AlertDialogCancel>
          <Button
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isPending}
            variant={"destructive"}
          >
            {isPending
              ? t("actions.processing")
              : isActive
                ? t("toggleStatus.confirmDeactivate")
                : t("toggleStatus.confirmActivate")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
