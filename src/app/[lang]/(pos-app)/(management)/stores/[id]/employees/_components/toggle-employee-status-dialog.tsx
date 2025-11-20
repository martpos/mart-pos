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
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export function ToggleEmployeeStatusDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation("store-employees");
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleConfirm = () => {
    startTransition(async () => {
      const { error } = await supabase.rpc("toggle_employee_status", {
        p_employee_id: employee.id,
      });

      if (error) {
        toast.error(t("toggle_status.error"), {
          description: error.message,
        });
      } else {
        toast.success(
          employee.is_active
            ? t("toggle_status.success_deactivate")
            : t("toggle_status.success_activate")
        );

        router.refresh();
        onOpenChange(false);
      }
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {employee.is_active
              ? t("toggle_status.deactivate_title")
              : t("toggle_status.activate_title")}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {employee.is_active
              ? t("toggle_status.deactivate_description")
              : t("toggle_status.activate_description")}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>{t("toggle_status.cancel")}</AlertDialogCancel>

          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isPending}
            className={employee.is_active ? "bg-red-600 hover:bg-red-700" : ""}
          >
            {isPending
              ? t("toggle_status.processing")
              : employee.is_active
                ? t("toggle_status.deactivate_button")
                : t("toggle_status.activate_button")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
