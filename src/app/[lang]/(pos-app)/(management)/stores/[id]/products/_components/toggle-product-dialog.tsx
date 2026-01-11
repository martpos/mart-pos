"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import type { Product } from "./columns";
import { useTranslation } from "react-i18next";
import { useRefreshStore } from "@/hooks/use-refresh";

export function ToggleProductDialog({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation("store-products");
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isActive = product.status === "active";
  const triggerRefresh = useRefreshStore((state) => state.triggerRefresh);

  async function handleToggle() {
    try {
      setLoading(true);
      const { error } = await supabase.rpc("toggle_product_status", {
        p_product_id: product.id,
        p_active: !isActive,
      });

      if (error) {
        console.error(error);
        alert(`${t("toggle.common.error")} ${error.message}`);
        return;
      }

      triggerRefresh();
      router.refresh();
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      alert(t("toggle.common.error"));
    } finally {
      setLoading(false);
    }
  }

  const icon = isActive ? (
    <IconEyeOff className="h-5 w-5 text-red-500" />
  ) : (
    <IconEye className="h-5 w-5 text-green-600" />
  );

  const title = isActive
    ? t("toggle.deactivate.title")
    : t("toggle.activate.title");

  const description = isActive
    ? t("toggle.deactivate.description", { name: product.name })
    : t("toggle.activate.description", { name: product.name });

  const buttonText = loading
    ? t("toggle.common.processing")
    : isActive
      ? t("toggle.deactivate.button")
      : t("toggle.activate.button");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {icon}
            {title}
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground mt-1">{description}</p>

        <div className="flex justify-end gap-2 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {t("toggle.common.cancel")}
          </Button>
          <Button
            type="button"
            onClick={handleToggle}
            disabled={loading}
            variant={isActive ? "destructive" : "secondary"}
          >
            {buttonText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
