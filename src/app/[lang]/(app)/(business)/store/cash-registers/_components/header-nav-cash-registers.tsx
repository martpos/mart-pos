"use client";

import POSHeader from "@/components/pos/pos-header";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useStore } from "@/hooks/pos/use-stores";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useCreateCashRegister } from "@/hooks/pos/use-create-cash-register";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { useBillingUsageStore } from "@/hooks/use-billing-usage-store";
import { useTranslation } from "react-i18next";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";

export function HeaderNavCashRegister() {
  const { t } = useTranslation("app-business-nav");
  const [openCreate, setOpenCreate] = useState(false);
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const storeId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(storeId);
  const queryClient = useQueryClient();
  const { createRegister } = useCreateCashRegister();
  const { currentEmployee } = usePOSSession();
  const permissions = getRolePermissionPolicy(currentEmployee?.role).cashRegisters;
  const registerLimit = usePlanLimit("registers");
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);
  const canCreate = Boolean(
    storeId &&
      currentEmployee?.id &&
      permissions.create &&
      environment !== "sandbox",
  );

  const showRegisterLimitReachedToast = () => {
    if (!registerLimit.hasLimit || !registerLimit.reached) return;
    toast.error(
      t("limits.registersReached", {
        used: registerLimit.used,
        limit: registerLimit.limit,
      }),
    );
  };

  const handleCreate = async () => {
    if (!storeId || !currentEmployee?.id) return;
    if (!permissions.create) {
      toast.error(t("cashRegisters.errors.noPermission"));
      return;
    }
    if (registerLimit.hasLimit && registerLimit.reached) {
      showRegisterLimitReachedToast();
      return;
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error(t("cashRegisters.errors.nameRequired"));
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      toast.error(t("cashRegisters.errors.pinDigits"));
      return;
    }
    const prev =
      (queryClient.getQueryData(["cash-registers", storeId]) as any[]) || [];
    const tempId = `temp-${Date.now()}`;
    queryClient.setQueryData(
      ["cash-registers", storeId],
      [
        {
          id: tempId,
          store_id: storeId,
          name: trimmedName,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        ...prev,
      ],
    );
    setIsSaving(true);
    const { error } = await createRegister(
      storeId,
      trimmedName,
      pin,
      currentEmployee.id,
    );
    setIsSaving(false);
    if (error) {
      queryClient.setQueryData(["cash-registers", storeId], prev);
      toast.error(error.message || t("cashRegisters.errors.create"));
      return;
    }
    toast.success(t("cashRegisters.success.created"));
    if (usageData) {
      setBillingUsage({
        ...usageData,
        usage: {
          ...usageData.usage,
          registers: usageData.usage.registers + 1,
        },
      });
    }
    setOpenCreate(false);
    setName("");
    setPin("");
    queryClient.invalidateQueries({ queryKey: ["cash-registers", storeId] });
  };

  const headerButtons = [
    ...(canCreate
      ? [
          {
            title: t("cashRegisters.actions.create"),
            icon: "IconPlus" as const,
            isPrimary: true,
            separatorBefore: true,
            onClick: () => {
              if (registerLimit.hasLimit && registerLimit.reached) {
                showRegisterLimitReachedToast();
                return;
              }
              setOpenCreate(true);
            },
          },
        ]
      : []),
    {
      title: t("actions.goToSell"),
      icon: "IconShoppingCart" as const,
      href: "/sell",
    },
  ];

  return (
    <div className="sticky top-0 z-30">
      <POSHeader buttons={headerButtons} />

      <Dialog open={canCreate && openCreate} onOpenChange={setOpenCreate}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("cashRegisters.dialog.title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("cashRegisters.fields.name")}
              </div>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("cashRegisters.fields.namePlaceholder")}
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("cashRegisters.fields.pin")}
              </div>
              <InputOTP maxLength={4} value={pin} onChange={setPin}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpenCreate(false)}>
                {t("actions.cancel")}
              </Button>
              <Button onClick={handleCreate} disabled={isSaving}>
                {isSaving
                  ? t("cashRegisters.actions.creating")
                  : t("cashRegisters.actions.confirmCreate")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
