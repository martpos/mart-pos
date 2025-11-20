/* eslint-disable react-hooks/rules-of-hooks */
"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

export function ChangeRoleDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: {
    id: string;
    role: "admin" | "cashier";
    full_name?: string;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation("store-employees");
  const supabase = createClient();
  const [role, setRole] = useState(employee.role);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = () => {
    if (role === employee.role) {
      toast.info(t("change_role.no_change"));
      return;
    }

    startTransition(async () => {
      const { error } = await supabase.rpc("update_employee_role", {
        p_employee_id: employee.id,
        p_role: role,
      });

      if (error) {
        toast.error(t("change_role.error_title"), {
          description: error.message,
        });
        return;
      }

      toast.success(
        t("change_role.success", {
          role: t(`change_role.roles.${role}`),
        })
      );

      router.refresh();
      onOpenChange(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("change_role.title")}</DialogTitle>
          <DialogDescription>{t("change_role.description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Select value={role} onValueChange={(v) => setRole(v as any)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="admin">
                {t("change_role.roles.admin")}
              </SelectItem>
              <SelectItem value="cashier">
                {t("change_role.roles.cashier")}
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={handleSubmit}
            disabled={isPending || role === null}
            className="w-full"
          >
            {isPending
              ? t("change_role.button.saving")
              : t("change_role.button.default")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
