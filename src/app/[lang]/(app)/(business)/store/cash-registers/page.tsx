"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import { useCashRegisterStore } from "@/hooks/pos/use-cash-register-store";
import { useCashRegisters } from "@/hooks/pos/use-cash-registers";
import { useStore } from "@/hooks/pos/use-stores";
import { useCashRegisterActions } from "@/hooks/pos/use-cash-register-actions";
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
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { useTranslation } from "react-i18next";
import { StoreAccessBlockedState } from "@/components/store/store-access-blocked-state";
import { useStoreAccess } from "@/hooks/pos/use-store-access";
import { useParams } from "next/navigation";
import { fetchPOSContextWithQueryClient } from "@/hooks/pos/use-pos-context";

export default function RegistersPage() {
  const { t } = useTranslation("app-store-cash-registers");
  const { t: tAccess } = useTranslation("app-store-access");
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(activeStoreId);
  const storeAccess = useStoreAccess();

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
          try {
            const data = await fetchPOSContextWithQueryClient(queryClient, {
              storeId: activeStoreId,
              cashRegisterId: register.id,
              environment,
            });
            if (cancelled || !data) return;
            const isOpen = data.sessionStatus === "SESSION_OPEN";
            setSession(
              activeStoreId,
              register.id,
              environment,
              isOpen ? "open" : "closed",
              data.sessionId ?? null,
              data.openedAt ?? null,
            );
          } catch {
            return;
          }
        }),
      );
    };

    syncSessionStatuses();
    return () => {
      cancelled = true;
    };
  }, [activeStoreId, environment, queryClient, registers, setSession]);

  const handleSelectRegister = (reg: any) => {
    setRegister({ id: reg.id, name: reg.name });
    toast.success(t("messages.registerSelected", { name: reg.name }));
  };

  const refreshRegisters = () => {
    if (!activeStoreId) return;
    queryClient.invalidateQueries({
      queryKey: ["cash-registers", activeStoreId],
    });
  };

  if (!storeAccess.loading && !storeAccess.teamSetupUnlocked) {
    const nextAction =
      storeAccess.nextTeamSetupStep === "sale"
        ? {
            label: tAccess("actions.goSell"),
            href: `/${lang}/sell`,
          }
        : storeAccess.nextTeamSetupStep === "profile"
          ? {
              label: tAccess("actions.goSettings"),
              href: `/${lang}/store/settings`,
            }
          : {
              label: tAccess("actions.goProducts"),
              href: `/${lang}/store/products`,
            };

    return (
      <StoreAccessBlockedState
        title={tAccess("cashRegistersAccess.title")}
        description={tAccess("cashRegistersAccess.description")}
        actions={[nextAction]}
      />
    );
  }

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
      toast.error(t("errors.noEditPermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.employeeNotFound"));
      return;
    }
    const trimmedName = nameValue.trim();
    if (!trimmedName) {
      toast.error(t("errors.nameRequired"));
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
      toast.error(error.message || t("errors.updateRegister"));
      return;
    }
    toast.success(t("messages.nameUpdated"));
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
      toast.error(t("errors.noPinPermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.employeeNotFound"));
      return;
    }
    if (!/^\d{4}$/.test(pinValue)) {
      toast.error(t("errors.pinDigits"));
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
      toast.error(error.message || t("errors.updatePin"));
      return;
    }
    toast.success(t("messages.pinUpdated"));
    setPinRegister(null);
    setPinValue("");
    refreshRegisters();
  };

  const handleToggle = async (reg: any, nextActive: boolean) => {
    if (!permissions.deactivate) {
      toast.error(t("errors.noTogglePermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.employeeNotFound"));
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
      toast.error(error.message || t("errors.updateStatus"));
      return;
    }
    toast.success(
      nextActive ? t("messages.registerActivated") : t("messages.registerDeactivated"),
    );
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
          {t("errors.noViewPermission")}
        </div>
      </div>
    );
  }

  const isSandboxEnvironment = environment === "sandbox";

  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      {isSandboxEnvironment ? (
        <Alert>
          <IconLock className="size-4" />
          <AlertTitle>{tAccess("sandboxLocks.cashRegisters.title")}</AlertTitle>
          <AlertDescription>
            {tAccess("sandboxLocks.cashRegisters.description")}
          </AlertDescription>
        </Alert>
      ) : null}

      <GenericExpandableList
        items={registers || []}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => item.name,
          subtitle: () => "",
          mobileSubtitle: (item) =>
            item.is_active ? t("status.active") : t("status.inactive"),
          showImageContainer: true,
          fallbackIcon: (
            <IconDeviceDesktop className="size-5 text-muted-foreground" />
          ),
        }}
        actions={
          isSandboxEnvironment
            ? []
            : [
                {
                  label: (item) =>
                    selectedRegister?.id === item.id
                      ? t("actions.registerSelected")
                      : t("actions.select"),
                  icon: (item) =>
                    selectedRegister?.id === item.id ? (
                      <IconCheck className="size-4 text-green-500" />
                    ) : (
                      <IconDeviceDesktopAnalytics className="size-4" />
                    ),
                  onClick: (item) => handleSelectRegister(item),
                },
                {
                  label: () => t("actions.editName"),
                  icon: () => <IconEdit className="size-4" />,
                  onClick: (item) => {
                    setEditingRegister(item);
                    setNameValue(item.name);
                  },
                  hidden: () => !permissions.update,
                },
                {
                  label: () => t("actions.changePin"),
                  icon: () => <IconKey className="size-4" />,
                  onClick: (item) => {
                    setPinRegister(item);
                    setPinValue("");
                  },
                  hidden: () => !permissions.changePin,
                },
                {
                  label: (item) =>
                    item.is_active
                      ? t("actions.deactivate")
                      : t("actions.activate"),
                  icon: () => <IconPower className="size-4" />,
                  variant: (item) =>
                    item.is_active ? "destructive" : "default",
                  onClick: (item) => {
                    if (item.is_active) {
                      setToggleRegister(item);
                    } else {
                      handleToggle(item, true);
                    }
                  },
                  hidden: () => !permissions.deactivate,
                },
              ]
        }
        disableExpand={isSandboxEnvironment}
        columns={[
          {
            label: t("list.columns.current"),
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
                <span>
                  {selectedRegister?.id === item.id ? t("common.yes") : t("common.no")}
                </span>
              </div>
            ),
          },
          {
            label: t("list.columns.session"),
            render: (item) => (
              <span>
                {activeStoreId &&
                sessionsByKey[`${activeStoreId}:${item.id}:${environment}`]
                  ?.status === "open"
                  ? t("session.open")
                  : t("session.closed")}
              </span>
            ),
          },
        ]}
        detailGroups={[
          {
            items: [
              { label: t("list.details.registerName"), render: (item) => item.name },
              {
                label: t("list.details.status"),
                render: (item) =>
                  item.is_active ? t("status.active") : t("status.inactive"),
              },
            ],
          },
          {
            items: [
              {
                label: t("list.details.createdAt"),
                render: (item) =>
                  canViewFullPII
                    ? new Date(item.created_at).toLocaleDateString()
                    : "••/••/••••",
              },
              {
                label: t("list.details.updatedAt"),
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
            {item.is_active ? t("status.active") : t("status.inactive")}
          </Badge>
        )}
      />

      {_hasHydrated && !selectedRegister && (
        <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-lg flex items-center gap-3">
          <IconLock className="size-5 text-orange-500" />
          <p className="text-sm text-orange-700 dark:text-orange-400 font-medium">
            {t("messages.noRegisterSelected")}
          </p>
        </div>
      )}

      <Dialog
        open={!!editingRegister}
        onOpenChange={(open) => !open && setEditingRegister(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("dialogs.editTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("fields.name")}
              </div>
              <Input
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                placeholder={t("fields.namePlaceholder")}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setEditingRegister(null)}
              >
                {t("actions.cancel")}
              </Button>
              <Button onClick={handleEditName} disabled={isSaving}>
                {isSaving ? t("actions.saving") : t("actions.save")}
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
            <DialogTitle>{t("dialogs.changePinTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("fields.newPin")}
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
                {t("actions.cancel")}
              </Button>
              <Button onClick={handleChangePin} disabled={isSaving}>
                {isSaving ? t("actions.saving") : t("actions.save")}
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
            <DialogTitle>{t("dialogs.deactivateTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>
              {t("dialogs.deactivateDescription", { name: toggleRegister?.name })}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setToggleRegister(null)}>
                {t("actions.cancel")}
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  toggleRegister && handleToggle(toggleRegister, false)
                }
                disabled={isSaving}
              >
                {isSaving ? t("actions.deactivating") : t("actions.deactivate")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
