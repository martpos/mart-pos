"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export function ToggleCashRegisterDialog({
  register,
  open,
  onOpenChange,
}: {
  register: { id: string; name: string; is_active: boolean };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { t } = useTranslation("store-cash-registers", {
    keyPrefix: "toggle-cash-register",
  });

  const handleToggle = async () => {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("toggle_cash_register_status", {
        p_cash_register_id: register.id,
        p_active: !register.is_active,
      });

      if (error) throw error;

      router.refresh();

      toast.success(
        register.is_active ? t("toast_deactivated") : t("toast_activated")
      );

      onOpenChange(false);
    } catch (err) {
      console.log("Error al cambiar estado de caja:", err);

      toast.error(t("toast_error_title"), {
        description: t("toast_error_description", {
          message: (err as Error).message,
        }),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {register.is_active ? t("title_deactivate") : t("title_activate")}
          </DialogTitle>

          <DialogDescription>
            {register.is_active
              ? t("description_confirm_deactivate", { name: register.name })
              : t("description_confirm_activate", { name: register.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("button_cancel")}
          </Button>

          <Button
            variant={register.is_active ? "destructive" : "default"}
            onClick={handleToggle}
            disabled={loading}
          >
            {loading
              ? t("button_processing")
              : register.is_active
                ? t("button_deactivate")
                : t("button_activate")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
