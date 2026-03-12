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

export function HeaderNavCashRegister() {
  const [openCreate, setOpenCreate] = useState(false);
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const storeId = useStore((state) => state.activeStore?.id);
  const queryClient = useQueryClient();
  const { createRegister } = useCreateCashRegister();
  const { currentEmployee } = usePOSSession();
  const permissions = getRolePermissionPolicy(currentEmployee?.role).cashRegisters;
  const registerLimit = usePlanLimit("registers");
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);
  const canCreate = Boolean(storeId && currentEmployee?.id && permissions.create);

  const showRegisterLimitReachedToast = () => {
    if (!registerLimit.hasLimit || !registerLimit.reached) return;
    toast.error(
      `Límite de cajas alcanzado (${registerLimit.used} de ${registerLimit.limit}).`,
    );
  };

  const handleCreate = async () => {
    if (!storeId || !currentEmployee?.id) return;
    if (!permissions.create) {
      toast.error("No tienes permisos para crear cajas");
      return;
    }
    if (registerLimit.hasLimit && registerLimit.reached) {
      showRegisterLimitReachedToast();
      return;
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("El nombre es requerido");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      toast.error("El PIN debe tener 4 dígitos");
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
      toast.error(error.message || "No se pudo crear la caja");
      return;
    }
    toast.success("Caja registradora creada");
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
            title: "Crear caja",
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
      title: "Ir a vender",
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
            <DialogTitle>Crear caja registradora</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Nombre</div>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Caja principal"
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                PIN (4 dígitos)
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
                Cancelar
              </Button>
              <Button onClick={handleCreate} disabled={isSaving}>
                {isSaving ? "Creando..." : "Crear"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
