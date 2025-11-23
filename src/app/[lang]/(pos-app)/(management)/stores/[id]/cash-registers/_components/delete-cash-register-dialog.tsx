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

export function DeleteCashRegisterDialog({
  register,
  open,
  onOpenChange,
}: {
  register: { id: string; name: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { t } = useTranslation("store-cash-registers", {
    keyPrefix: "delete-cash-register",
  });

  const handleDelete = async () => {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("delete_cash_register", {
        p_cash_register_id: register.id,
      });

      if (error) throw error;

      router.refresh();
      toast.success(t("toast_success"));
      onOpenChange(false);
    } catch (err) {
      console.log("Error al eliminar caja:", err);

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
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { name: register.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("button_cancel")}
          </Button>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? t("button_deleting") : t("button_delete")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
