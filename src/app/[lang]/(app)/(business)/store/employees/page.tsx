"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import {
  useEmployeeActions,
  useEmployees,
  useResendEmployeeInvitation,
} from "@features/employees";
import {
  GenericExpandableList,
  GenericListSkeleton,
  getRolePermissionPolicy,
  maskEmail,
  maskPhone,
  usePOSSession,
} from "@features/pos";
import {
  useActiveStoreEnvironment,
  useStore,
  useStoreDateFormatter,
} from "@features/stores";
import {
  IconEdit,
  IconKey,
  IconLock,
  IconLockOpen,
  IconPower,
  IconTrash,
  IconUserCog,
  IconUserSquare,
} from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { UserIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export interface Employee {
  id: string;
  internal_id?: string | null;
  full_name: string;
  email: string;
  role: string;
  phone_number: string;
  second_phone_number?: string | null;
  photo: string | null;
  is_active: boolean;
  is_fired?: boolean;
  invitation_status?: "pending" | "accepted" | string | null;
  pin_hash?: string | null;
  requieres_pin_cash_register: boolean;
  created_at: string;
}

export default function EmployeesPage() {
  const { t } = useTranslation("app-store-employees");
  const { t: tAccess } = useTranslation("app-store-access");
  const storeId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(storeId);
  const { data: employees, isLoading } = useEmployees(storeId);
  const {
    toggleStatus,
    updateData,
    updateRole,
    deletePendingInvitation,
    changeEmployeePin,
  } = useEmployeeActions();
  const resendInvitation = useResendEmployeeInvitation();
  const { currentEmployee } = usePOSSession();
  const actorRole = String(currentEmployee?.role || "").toLowerCase();
  const employeePermissions = getRolePermissionPolicy(actorRole).employees;
  const canViewFullPII = employeePermissions.viewFullPII;
  const canUpdateEmployees = employeePermissions.update;
  const canDeactivateEmployees = employeePermissions.deactivate;
  const canChangeEmployeeRole = employeePermissions.changeRole;
  const canChangeEmployeePin = employeePermissions.changePin;
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string) || "es";
  const queryClient = useQueryClient();
  const { formatDateOnly } = useStoreDateFormatter();
  const supabase = createClient();

  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [roleEmployee, setRoleEmployee] = useState<Employee | null>(null);
  const [toggleEmployee, setToggleEmployee] = useState<Employee | null>(null);
  const [pendingDeletionEmployee, setPendingDeletionEmployee] =
    useState<Employee | null>(null);
  const [pinEmployee, setPinEmployee] = useState<Employee | null>(null);
  const [nameValue, setNameValue] = useState("");
  const [phoneValue, setPhoneValue] = useState("");
  const [secondPhoneValue, setSecondPhoneValue] = useState("");
  const [requiresPin, setRequiresPin] = useState(false);
  const [roleValue, setRoleValue] = useState("cashier");
  const [pinValue, setPinValue] = useState("");
  const [fixedPinDigits, setFixedPinDigits] = useState("");
  const [reauthPassword, setReauthPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const formatRoleLabel = (role?: string | null) => {
    const normalized = String(role || "").toLowerCase();
    if (normalized === "admin") return t("roles.admin");
    if (normalized === "cashier") return t("roles.cashier");
    if (normalized === "owner") return t("roles.owner");
    return role || "-";
  };

  const formatInvitationStatus = (employee: Employee) => {
    if (employee.invitation_status === "pending") return t("status.pending");
    if (employee.is_fired) return t("status.fired");
    if (employee.is_active) return t("status.active");
    return t("status.inactive");
  };

  const regenerateFixedPinDigits = () => {
    const a = Math.floor(Math.random() * 10);
    const b = Math.floor(Math.random() * 10);
    setFixedPinDigits(`${a}${b}`);
  };

  const getEmployeesCache = () => {
    if (!storeId) return [];
    return (
      (queryClient.getQueryData(["store-employees", storeId]) as Employee[]) ||
      []
    );
  };

  const setEmployeesCache = (next: Employee[]) => {
    if (!storeId) return;
    queryClient.setQueryData(["store-employees", storeId], next);
  };

  const refreshEmployees = () => {
    if (!storeId) return;
    queryClient.invalidateQueries({ queryKey: ["store-employees", storeId] });
  };

  const handleEditEmployee = async () => {
    if (!editingEmployee) return;
    if (!canUpdateEmployees) {
      toast.error(t("errors.noEditPermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.currentEmployeeNotIdentified"));
      return;
    }
    const trimmedName = nameValue.trim();
    if (!trimmedName) {
      toast.error(t("errors.nameRequired"));
      return;
    }
    const prev = getEmployeesCache();
    setEmployeesCache(
      prev.map((e) =>
        e.id === editingEmployee.id
          ? {
              ...e,
              full_name: trimmedName,
              phone_number: phoneValue,
              second_phone_number: secondPhoneValue,
              requieres_pin_cash_register: requiresPin,
            }
          : e,
      ),
    );
    setIsSaving(true);
    const { error } = await updateData({
      employeeId: editingEmployee.id,
      fullName: trimmedName,
      phone: phoneValue,
      secondPhone: secondPhoneValue,
      requiresPin,
      actorEmployeeId: currentEmployee.id,
    });
    setIsSaving(false);
    if (error) {
      setEmployeesCache(prev);
      toast.error(error.message || t("errors.updateEmployeeFailed"));
      return;
    }
    toast.success(t("toasts.employeeUpdated"));
    setEditingEmployee(null);
    refreshEmployees();
  };

  const handleChangeRole = async () => {
    if (!roleEmployee) return;
    if (!canChangeEmployeeRole) {
      toast.error(t("errors.noChangeRolePermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.currentEmployeeNotIdentified"));
      return;
    }
    const prev = getEmployeesCache();
    setEmployeesCache(
      prev.map((e) =>
        e.id === roleEmployee.id ? { ...e, role: roleValue } : e,
      ),
    );
    setIsSaving(true);
    const { error } = await updateRole(
      roleEmployee.id,
      roleValue,
      currentEmployee.id,
    );
    setIsSaving(false);
    if (error) {
      setEmployeesCache(prev);
      toast.error(error.message || t("errors.updateRoleFailed"));
      return;
    }
    toast.success(t("toasts.roleUpdated"));
    setRoleEmployee(null);
    refreshEmployees();
  };

  const handleToggleEmployee = async (emp: Employee) => {
    if (!canDeactivateEmployees) {
      toast.error(t("errors.noTogglePermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.currentEmployeeNotIdentified"));
      return;
    }
    const prev = getEmployeesCache();
    const nextActive = !emp.is_active;
    setEmployeesCache(
      prev.map((e) => (e.id === emp.id ? { ...e, is_active: nextActive } : e)),
    );
    setIsSaving(true);
    const { error } = await toggleStatus(
      emp.id,
      nextActive,
      currentEmployee.id,
    );
    setIsSaving(false);
    if (error) {
      setEmployeesCache(prev);
      toast.error(error.message || t("errors.updateStatusFailed"));
      return;
    }
    toast.success(
      emp.is_active
        ? t("toasts.employeeDeactivated")
        : t("toasts.employeeActivated"),
    );
    setToggleEmployee(null);
    refreshEmployees();
  };

  const handleResendInvitation = async (emp: Employee) => {
    try {
      await resendInvitation.mutateAsync({
        employeeId: emp.id,
        email: emp.email,
        lang,
      });
      toast.success(t("toasts.invitationResent"), {
        description: t("toasts.invitationResentDescription", {
          email: emp.email,
        }),
      });
    } catch (error: any) {
      toast.error(t("errors.resendFailed"), {
        description: error?.message || t("errors.tryAgain"),
      });
    }
  };

  const handleDeletePendingInvitationEmployee = async (emp: Employee) => {
    if (!canDeactivateEmployees) {
      toast.error(t("errors.noDeleteInvitationPermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.currentEmployeeNotIdentified"));
      return;
    }

    const prev = getEmployeesCache();
    setEmployeesCache(prev.filter((e) => e.id !== emp.id));
    setIsSaving(true);
    const { error } = await deletePendingInvitation(emp.id, currentEmployee.id);
    setIsSaving(false);
    if (error) {
      setEmployeesCache(prev);
      toast.error(error.message || t("errors.deleteInvitationFailed"));
      return;
    }

    toast.success(t("toasts.invitationDeleted"));
    setPendingDeletionEmployee(null);
    refreshEmployees();
  };

  const handleChangeEmployeePin = async () => {
    if (!pinEmployee) return;
    if (!canChangeEmployeePin) {
      toast.error(t("errors.noChangePinPermission"));
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("errors.currentEmployeeNotIdentified"));
      return;
    }
    const isOwnerChangingOwnPin =
      actorRole === "owner" && pinEmployee.id === currentEmployee.id;
    if (isOwnerChangingOwnPin) {
      if (!reauthPassword.trim()) {
        toast.error(
          t("errors.ownerReauthRequired", {
            defaultValue:
              "Para cambiar tu PIN debes reautenticarte con tu contrasena.",
          }),
        );
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const email = user?.email;
      if (!email) {
        toast.error(
          t("errors.authEmailNotAvailable", {
            defaultValue: "No pudimos validar tu correo de acceso.",
          }),
        );
        return;
      }
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email,
        password: reauthPassword,
      });
      if (reauthError) {
        toast.error(
          t("errors.ownerReauthFailed", {
            defaultValue: "No pudimos validar tu identidad. Intenta de nuevo.",
          }),
        );
        return;
      }
    }
    if (!/^\d{4}$/.test(pinValue)) {
      toast.error(t("errors.pinMustBe6Digits"));
      return;
    }
    if (!/^\d{2}$/.test(fixedPinDigits)) {
      toast.error(t("errors.pinPrefixGenerationFailed"));
      return;
    }
    const fullPin = `${fixedPinDigits}${pinValue}`;

    setIsSaving(true);
    const { error } = await changeEmployeePin(
      pinEmployee.id,
      fullPin,
      currentEmployee.id,
    );
    setIsSaving(false);
    if (error) {
      toast.error(error.message || t("errors.changePinFailed"));
      return;
    }

    toast.success(t("toasts.pinUpdated"));
    setPinEmployee(null);
    setPinValue("");
    setFixedPinDigits("");
    setReauthPassword("");
    refreshEmployees();
  };

  if (isLoading || !employees) {
    return (
      <div className="p-4">
        <GenericListSkeleton rows={5} />
      </div>
    );
  }

  const activeEmployeesCount = employees.filter(
    (employee) => employee.is_active && !employee.is_fired,
  ).length;
  const isPosLockEnabled = activeEmployeesCount > 1;
  const isSandboxEnvironment = environment === "sandbox";

  if (!employeePermissions.view) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          {t("permissions.viewDenied")}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 gap-4 flex h-full flex-col w-full">
      {isSandboxEnvironment ? (
        <Alert>
          <IconLock className="size-4" />
          <AlertTitle>{tAccess("sandboxLocks.employees.title")}</AlertTitle>
          <AlertDescription>
            {tAccess("sandboxLocks.employees.description")}
          </AlertDescription>
        </Alert>
      ) : null}

      <Alert className="bg-muted/20 border-border/70">
        {isPosLockEnabled ? (
          <IconLock className="size-4 text-foreground" />
        ) : (
          <IconLockOpen className="size-4 text-muted-foreground" />
        )}
        <AlertTitle className="flex items-center gap-2">
          <span>{t("posLock.title")}</span>
        </AlertTitle>
        <AlertDescription className="max-w-[72ch]">
          {isPosLockEnabled ? (
            <p>{t("posLock.enabled")}</p>
          ) : (
            <p>{t("posLock.disabled")}</p>
          )}
        </AlertDescription>
      </Alert>

      <GenericExpandableList<Employee>
        items={employees}
        identifier={(e) => e.id}
        mainInfo={{
          title: (e) => e.full_name,
          subtitle: (e) => (canViewFullPII ? e.email : maskEmail(e.email)),
          mobileSubtitle: (e) => formatRoleLabel(e.role),
          image: (e) => e.photo,
          showImageContainer: false,
          fallbackIcon: <IconUserSquare className="text-muted-foreground/50" />,
        }}
        columns={[
          {
            label: t("columns.role"),
            render: (e) => formatRoleLabel(e.role),
          },
          {
            label: t("columns.phone"),
            render: (e) =>
              canViewFullPII
                ? e.phone_number || "-"
                : maskPhone(e.phone_number || null),
          },
        ]}
        statusBadge={(e) => (
          <Badge
            variant={
              e.invitation_status === "pending"
                ? "secondary"
                : e.is_active
                  ? "default"
                  : "secondary"
            }
          >
            {formatInvitationStatus(e)}
          </Badge>
        )}
        actions={
          isSandboxEnvironment
            ? []
            : [
                {
                  label: () => t("actions.editEmployee"),
                  icon: () => <IconEdit className="size-4" />,
                  onClick: (item) => {
                    setEditingEmployee(item);
                    setNameValue(item.full_name || "");
                    setPhoneValue(item.phone_number || "");
                    setSecondPhoneValue(item.second_phone_number || "");
                    setRequiresPin(!!item.requieres_pin_cash_register);
                  },
                  hidden: (item) =>
                    item.invitation_status === "pending" || !canUpdateEmployees,
                },
                {
                  label: () => t("actions.resendInvitation"),
                  icon: () => <IconUserCog className="size-4" />,
                  onClick: (item) => {
                    handleResendInvitation(item);
                  },
                  hidden: (item) => item.invitation_status !== "pending",
                },
                {
                  label: () => t("actions.deleteInvitation"),
                  icon: () => <IconTrash className="size-4" />,
                  variant: () => "destructive" as const,
                  onClick: (item) => {
                    setPendingDeletionEmployee(item);
                  },
                  hidden: (item) =>
                    item.invitation_status !== "pending" ||
                    !canDeactivateEmployees,
                },
                {
                  label: () => t("actions.changeRole"),
                  icon: () => <IconUserCog className="size-4" />,
                  onClick: (item) => {
                    setRoleEmployee(item);
                    setRoleValue(item.role);
                  },
                  hidden: (item) =>
                    item.role === "owner" ||
                    item.invitation_status === "pending" ||
                    !canChangeEmployeeRole,
                },
                {
                  label: () => t("actions.changePin"),
                  icon: () => <IconKey className="size-4" />,
                  onClick: (item) => {
                    setPinEmployee(item);
                    setPinValue("");
                    setReauthPassword("");
                    regenerateFixedPinDigits();
                  },
                  hidden: (item) =>
                    item.invitation_status !== "accepted" ||
                    !item.is_active ||
                    !!item.is_fired ||
                    !canChangeEmployeePin,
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
                      setToggleEmployee(item);
                    } else {
                      handleToggleEmployee(item);
                    }
                  },
                  hidden: (item) =>
                    item.role === "owner" ||
                    item.invitation_status === "pending" ||
                    !canDeactivateEmployees,
                },
              ]
        }
        disableExpand={isSandboxEnvironment}
        detailGroups={[
          {
            items: [
              {
                label: t("columns.email"),
                render: (e) => (canViewFullPII ? e.email : maskEmail(e.email)),
              },
              {
                label: t("columns.access"),
                render: (e) =>
                  e.invitation_status === "pending"
                    ? t("status.pendingActivation")
                    : t("status.active"),
              },
            ],
          },
          {
            items: [
              {
                label: t("columns.employmentStatus"),
                render: (e) =>
                  e.is_fired ? t("status.fired") : t("status.current"),
              },
              {
                label: t("columns.secondPhone"),
                render: (e) =>
                  canViewFullPII
                    ? e.second_phone_number || "-"
                    : maskPhone(e.second_phone_number || null),
              },
              {
                label: t("columns.requiresPin"),
                render: (e) =>
                  e.requieres_pin_cash_register
                    ? t("labels.yes")
                    : t("labels.no"),
              },
            ],
          },
          {
            items: [
              {
                label: t("columns.internalId"),
                render: (e) =>
                  canViewFullPII ? e.internal_id || "-" : "••••••",
              },
              {
                label: t("columns.assignedPin"),
                render: (e) =>
                  canViewFullPII
                    ? e.pin_hash
                      ? t("labels.yes")
                      : t("labels.no")
                    : "••••",
              },
              {
                label: t("columns.lastConnection"),
                render: () => (canViewFullPII ? "-" : "••••"),
              },
              {
                label: t("columns.entryDate"),
                render: (e) =>
                  canViewFullPII
                    ? formatDateOnly(e.created_at)
                    : "••/••/••••",
              },
            ],
          },
        ]}
      />

      <Dialog
        open={!!editingEmployee}
        onOpenChange={(open) => !open && setEditingEmployee(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("dialogs.edit.title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("dialogs.edit.fullName")}
              </div>
              <InputGroup>
                <InputGroupInput
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                />
                <InputGroupAddon align="inline-start">
                  <UserIcon className="size-4" />
                </InputGroupAddon>
              </InputGroup>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("dialogs.edit.phone")}
              </div>
              <PhoneNumberInput
                value={phoneValue}
                onChange={setPhoneValue}
                placeholder={t("dialogs.edit.phone")}
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("dialogs.edit.secondPhone")}
              </div>
              <PhoneNumberInput
                value={secondPhoneValue}
                onChange={setSecondPhoneValue}
                placeholder={t("dialogs.edit.secondPhone")}
              />
            </div>
            {editingEmployee?.role !== "owner" && (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={requiresPin}
                  onCheckedChange={(v) => setRequiresPin(!!v)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("dialogs.edit.requiresPin")}
                </span>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setEditingEmployee(null)}
              >
                {t("actions.cancel")}
              </Button>
              <Button onClick={handleEditEmployee} disabled={isSaving}>
                {isSaving ? t("actions.saving") : t("actions.save")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!roleEmployee}
        onOpenChange={(open) => !open && setRoleEmployee(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("dialogs.role.title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("dialogs.role.label")}
              </div>
              <Select value={roleValue} onValueChange={setRoleValue}>
                <SelectTrigger>
                  <SelectValue placeholder={t("dialogs.role.placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">{t("roles.admin")}</SelectItem>
                  <SelectItem value="cashier">{t("roles.cashier")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRoleEmployee(null)}>
                {t("actions.cancel")}
              </Button>
              <Button onClick={handleChangeRole} disabled={isSaving}>
                {isSaving ? t("actions.saving") : t("actions.save")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!toggleEmployee}
        onOpenChange={(open) => !open && setToggleEmployee(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("dialogs.deactivate.title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>
              {t("dialogs.deactivate.description", {
                name: toggleEmployee?.full_name,
              })}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setToggleEmployee(null)}>
                {t("actions.cancel")}
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  toggleEmployee && handleToggleEmployee(toggleEmployee)
                }
                disabled={isSaving}
              >
                {isSaving ? t("actions.deactivating") : t("actions.deactivate")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!pinEmployee}
        onOpenChange={(open) => {
          if (!open) {
            setPinEmployee(null);
            setPinValue("");
            setFixedPinDigits("");
            setReauthPassword("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("dialogs.pin.title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t("dialogs.pin.description", { name: pinEmployee?.full_name })}
            </p>
            <InputOTP
              maxLength={6}
              value={`${fixedPinDigits}${pinValue}`}
              onChange={(value) => {
                const cleaned = value.replace(/\D/g, "");
                setPinValue(cleaned.slice(2, 6));
              }}
            >
              <InputOTPGroup>
                <InputOTPSlot
                  index={0}
                  className="bg-muted/60 text-muted-foreground border-muted-foreground/30 font-medium"
                />
                <InputOTPSlot
                  index={1}
                  className="bg-muted/60 text-muted-foreground border-muted-foreground/30 font-medium"
                />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
            <p className="text-xs text-muted-foreground">
              {t("dialogs.pin.hint")}
            </p>
            {actorRole === "owner" &&
            pinEmployee?.id === currentEmployee?.id ? (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  {t("dialogs.pin.reauthPassword", {
                    defaultValue: "Confirma tu contrasena para continuar",
                  })}
                </p>
                <Input
                  type="password"
                  value={reauthPassword}
                  onChange={(event) => setReauthPassword(event.target.value)}
                  placeholder={t("dialogs.pin.reauthPasswordPlaceholder", {
                    defaultValue: "Contrasena de tu cuenta",
                  })}
                />
              </div>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setPinEmployee(null);
                  setPinValue("");
                  setFixedPinDigits("");
                  setReauthPassword("");
                }}
              >
                {t("actions.cancel")}
              </Button>
              <Button
                onClick={handleChangeEmployeePin}
                disabled={isSaving || pinValue.length !== 4}
              >
                {isSaving ? t("actions.saving") : t("actions.save")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!pendingDeletionEmployee}
        onOpenChange={(open) => !open && setPendingDeletionEmployee(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("dialogs.deleteInvitation.title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>
              {t("dialogs.deleteInvitation.description", {
                name: pendingDeletionEmployee?.full_name,
              })}
            </p>
            <p>{t("dialogs.deleteInvitation.warning")}</p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setPendingDeletionEmployee(null)}
              >
                {t("actions.cancel")}
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  pendingDeletionEmployee &&
                  handleDeletePendingInvitationEmployee(pendingDeletionEmployee)
                }
                disabled={isSaving}
              >
                {isSaving ? t("actions.deleting") : t("actions.delete")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
