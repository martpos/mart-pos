"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import GenericExpandableList from "@/pos/components/expandable-list";
import { GenericListSkeleton } from "@/pos/components/expandable-list-skeleton";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import { useCashRegisters } from "@/pos/hooks/use-cash-registers";
import { useStore } from "@/pos/hooks/use-stores";
import { useCashRegisterActions } from "@/pos/hooks/use-cash-register-actions";
import {
  IconCheck,
  IconEdit,
  IconKey,
  IconPower,
  IconDeviceDesktop,
  IconDeviceDesktopAnalytics,
  IconLock,
} from "@tabler/icons-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos-role-access";
import { getPOSContextAction } from "@/pos/actions/sales";

export default function RegistersPage() {
  const activeStoreId = useStore((state) => state.activeStore?.id);

  const {
    data: registers,
    isLoading,
  } = useCashRegisters(activeStoreId);

  const {
    selectedRegister,
    setRegister,
    clearRegister,
    _hasHydrated,
    sessionsByKey,
    setSession,
  } =
    useCashRegisterStore();
  const queryClient = useQueryClient();
  const { currentEmployee } = usePOSSession();
  const { editName, changePin, toggleStatus } = useCashRegisterActions();
  const permissions = getRolePermissionPolicy(currentEmployee?.role).cashRegisters;
  const canViewFullPII = permissions.viewFullPII;

  const [editingRegister, setEditingRegister] = useState<any | null>(null);
  const [pinRegister, setPinRegister] = useState<any | null>(null);
  const [toggleRegister, setToggleRegister] = useState<any | null>(null);
  const [nameValue, setNameValue] = useState("");
  const [pinValue, setPinValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!_hasHydrated || !registers?.length) return;

    const selectedStillExists = selectedRegister
      ? registers.some((reg) => reg.id === selectedRegister.id)
      : false;

    if (selectedStillExists) return;

    const fallback =
      registers.find((reg) => reg.is_active) ??
      registers[0];

    if (!fallback) return;
    setRegister({ id: fallback.id, name: fallback.name });
  }, [_hasHydrated, registers, selectedRegister, setRegister]);

  useEffect(() => {
    if (!activeStoreId || !registers?.length) return;
    let cancelled = false;

    const syncSessionStatuses = async () => {
      await Promise.all(
        registers.map(async (register) => {
          const { data, error } = await getPOSContextAction({
            storeId: activeStoreId,
            cashRegisterId: register.id,
          });

          if (cancelled || error || !data) return;
          const isOpen = data.sessionStatus === "SESSION_OPEN";
          setSession(
            activeStoreId,
            register.id,
            isOpen ? "open" : "closed",
            data.sessionId ?? null,
            data.openedAt ?? null,
          );
        }),
      );
    };

    syncSessionStatuses();
    return () => {
      cancelled = true;
    };
  }, [activeStoreId, registers, setSession]);

  const handleSelectRegister = (reg: any) => {
    setRegister({ id: reg.id, name: reg.name });
    toast.success(`Caja "${reg.name}" seleccionada para este dispositivo`);
  };

  const refreshRegisters = () => {
    if (!activeStoreId) return;
    queryClient.invalidateQueries({
      queryKey: ["cash-registers", activeStoreId],
    });
  };

  const getRegistersCache = () => {
    if (!activeStoreId) return [];
    return (
      (queryClient.getQueryData(["cash-registers", activeStoreId]) as any[]) ||
      []
    );
  };

  const setRegistersCache = (next: any[]) => {
    if (!activeStoreId) return;
    queryClient.setQueryData(["cash-registers", activeStoreId], next);
  };

  const handleEditName = async () => {
    if (!editingRegister) return;
    if (!permissions.update) {
      toast.error("No tienes permisos para editar cajas");
      return;
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }
    const trimmedName = nameValue.trim();
    if (!trimmedName) {
      toast.error("El nombre es requerido");
      return;
    }
    const prev = getRegistersCache();
    setRegistersCache(
      prev.map((r) =>
        r.id === editingRegister.id ? { ...r, name: trimmedName } : r,
      ),
    );
    setIsSaving(true);
    const { error } = await editName(
      editingRegister.id,
      trimmedName,
      currentEmployee.id,
    );
    setIsSaving(false);
    if (error) {
      setRegistersCache(prev);
      toast.error(error.message || "No se pudo actualizar la caja");
      return;
    }
    toast.success("Nombre actualizado");
    if (selectedRegister?.id === editingRegister.id) {
      setRegister({ id: editingRegister.id, name: trimmedName });
    }
    setEditingRegister(null);
    setNameValue("");
    refreshRegisters();
  };

  const handleChangePin = async () => {
    if (!pinRegister) return;
    if (!permissions.changePin) {
      toast.error("No tienes permisos para cambiar el PIN");
      return;
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }
    if (!/^\d{4}$/.test(pinValue)) {
      toast.error("El PIN debe tener 4 dígitos");
      return;
    }
    const prev = getRegistersCache();
    setRegistersCache(
      prev.map((r) =>
        r.id === pinRegister.id
          ? { ...r, updated_at: new Date().toISOString() }
          : r,
      ),
    );
    setIsSaving(true);
    const { error } = await changePin(
      pinRegister.id,
      pinValue,
      currentEmployee.id,
    );
    setIsSaving(false);
    if (error) {
      setRegistersCache(prev);
      toast.error(error.message || "No se pudo cambiar el PIN");
      return;
    }
    toast.success("PIN actualizado");
    setPinRegister(null);
    setPinValue("");
    refreshRegisters();
  };

  const handleToggle = async (reg: any, nextActive: boolean) => {
    if (!permissions.deactivate) {
      toast.error("No tienes permisos para activar o desactivar cajas");
      return;
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }
    const prev = getRegistersCache();
    setRegistersCache(
      prev.map((r) => (r.id === reg.id ? { ...r, is_active: nextActive } : r)),
    );
    setIsSaving(true);
    const { error } = await toggleStatus(
      reg.id,
      nextActive,
      currentEmployee.id,
    );
    setIsSaving(false);
    if (error) {
      setRegistersCache(prev);
      toast.error(error.message || "No se pudo actualizar el estado");
      return;
    }
    toast.success(nextActive ? "Caja activada" : "Caja desactivada");
    if (!nextActive && selectedRegister?.id === reg.id) {
      clearRegister();
    }
    setToggleRegister(null);
    refreshRegisters();
  };

  if (isLoading || !registers)
    return (
      <div className="p-4">
        <GenericListSkeleton rows={5} />
      </div>
    );

  if (!permissions.view) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          Tu rol no tiene permisos para ver cajas registradoras.
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      <GenericExpandableList
        items={registers || []}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => item.name,
          subtitle: () => "",
          mobileSubtitle: (item) => (item.is_active ? "Activa" : "Inactiva"),
          showImageContainer: true,
          fallbackIcon: (
            <IconDeviceDesktop className="size-5 text-muted-foreground" />
          ),
        }}
        actions={[
          {
            label: (item) =>
              selectedRegister?.id === item.id
                ? "Caja seleccionada"
                : "Seleccionar",
            icon: (item) =>
              selectedRegister?.id === item.id ? (
                <IconCheck className="size-4 text-green-500" />
              ) : (
                <IconDeviceDesktopAnalytics className="size-4" />
              ),
            onClick: (item) => handleSelectRegister(item),
          },
          {
            label: () => "Editar nombre",
            icon: () => <IconEdit className="size-4" />,
            onClick: (item) => {
              setEditingRegister(item);
              setNameValue(item.name);
            },
            hidden: () => !permissions.update,
          },
          {
            label: () => "Cambiar PIN",
            icon: () => <IconKey className="size-4" />,
            onClick: (item) => {
              setPinRegister(item);
              setPinValue("");
            },
            hidden: () => !permissions.changePin,
          },
          {
            label: (item) => (item.is_active ? "Desactivar" : "Activar"),
            icon: () => <IconPower className="size-4" />,
            variant: (item) => (item.is_active ? "destructive" : "default"),
            onClick: (item) => {
              if (item.is_active) {
                setToggleRegister(item);
              } else {
                handleToggle(item, true);
              }
            },
            hidden: () => !permissions.deactivate,
          },
        ]}
        columns={[
          {
            label: "Actual",
            render: (item) => (
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "size-2 rounded-full",
                    selectedRegister?.id === item.id
                      ? "bg-green-500"
                      : "bg-transparent",
                  )}
                />
                <span>{selectedRegister?.id === item.id ? "Sí" : "No"}</span>
              </div>
            ),
          },
          {
            label: "Sesión",
            render: (item) => (
              <span>
                {activeStoreId &&
                sessionsByKey[`${activeStoreId}:${item.id}`]?.status === "open"
                  ? "Abierta"
                  : "Cerrada"}
              </span>
            ),
          },
        ]}
        detailGroups={[
          {
            items: [
              { label: "Nombre de Caja", render: (item) => item.name },
              {
                label: "Estado",
                render: (item) => (item.is_active ? "Activa" : "Inactiva"),
              },
            ],
          },
          {
            items: [
              {
                label: "Fecha de Creación",
                render: (item) =>
                  canViewFullPII
                    ? new Date(item.created_at).toLocaleDateString()
                    : "••/••/••••",
              },
              {
                label: "Última Modificación",
                render: (item) =>
                  canViewFullPII
                    ? new Date(item.updated_at).toLocaleDateString()
                    : "••/••/••••",
              },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.is_active ? "default" : "secondary"}>
            {item.is_active ? "Activa" : "Inactiva"}
          </Badge>
        )}
      />

      {_hasHydrated && !selectedRegister && (
        <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-lg flex items-center gap-3">
          <IconLock className="size-5 text-orange-500" />
          <p className="text-sm text-orange-700 dark:text-orange-400 font-medium">
            No has seleccionado una caja para este dispositivo. Selecciona una
            para poder realizar ventas.
          </p>
        </div>
      )}

      <Dialog
        open={!!editingRegister}
        onOpenChange={(open) => !open && setEditingRegister(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar caja registradora</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Nombre</div>
              <Input
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                placeholder="Nombre de la caja"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setEditingRegister(null)}
              >
                Cancelar
              </Button>
              <Button onClick={handleEditName} disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!pinRegister}
        onOpenChange={(open) => !open && setPinRegister(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cambiar PIN</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                Nuevo PIN (4 dígitos)
              </div>
              <InputOTP maxLength={4} value={pinValue} onChange={setPinValue}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPinRegister(null)}>
                Cancelar
              </Button>
              <Button onClick={handleChangePin} disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!toggleRegister}
        onOpenChange={(open) => !open && setToggleRegister(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Desactivar caja</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>
              ¿Estás seguro de desactivar la caja &rsquo;{toggleRegister?.name}
              &rsquo;?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setToggleRegister(null)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  toggleRegister && handleToggle(toggleRegister, false)
                }
                disabled={isSaving}
              >
                {isSaving ? "Desactivando..." : "Desactivar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
