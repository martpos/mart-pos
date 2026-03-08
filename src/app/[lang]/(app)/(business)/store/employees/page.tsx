"use client";

import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import {
  IconUserSquare,
  IconEdit,
  IconUserCog,
  IconPower,
  IconLock,
  IconLockOpen,
  IconTrash,
  IconKey,
} from "@tabler/icons-react";
import React, { useState } from "react";
import { useEmployees } from "@/hooks/pos/use-employees";
import { useStore } from "@/hooks/pos/use-stores";
import { useEmployeeActions } from "@/hooks/pos/use-employee-actions";
import { useQueryClient } from "@tanstack/react-query";
import { useResendEmployeeInvitation } from "@/hooks/pos/use-resend-employee-invitation";
import { useParams } from "next/navigation";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { toast } from "sonner";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { maskEmail, maskPhone } from "@/lib/pos/customer-mask";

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
  const storeId = useStore((state) => state.activeStore?.id);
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
  const lang = Array.isArray(params?.lang) ? params?.lang[0] : (params?.lang as string) || "es";
  const queryClient = useQueryClient();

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
  const [isSaving, setIsSaving] = useState(false);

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
      toast.error("No tienes permisos para editar empleados");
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
      toast.error(error.message || "No se pudo actualizar el empleado");
      return;
    }
    toast.success("Empleado actualizado");
    setEditingEmployee(null);
    refreshEmployees();
  };

  const handleChangeRole = async () => {
    if (!roleEmployee) return;
    if (!canChangeEmployeeRole) {
      toast.error("No tienes permisos para cambiar el rol");
      return;
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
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
      toast.error(error.message || "No se pudo actualizar el rol");
      return;
    }
    toast.success("Rol actualizado");
    setRoleEmployee(null);
    refreshEmployees();
  };

  const handleToggleEmployee = async (emp: Employee) => {
    if (!canDeactivateEmployees) {
      toast.error("No tienes permisos para activar o desactivar empleados");
      return;
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }
    const prev = getEmployeesCache();
    const nextActive = !emp.is_active;
    setEmployeesCache(
      prev.map((e) =>
        e.id === emp.id ? { ...e, is_active: nextActive } : e,
      ),
    );
    setIsSaving(true);
    const { error } = await toggleStatus(emp.id, nextActive, currentEmployee.id);
    setIsSaving(false);
    if (error) {
      setEmployeesCache(prev);
      toast.error(error.message || "No se pudo actualizar el estado");
      return;
    }
    toast.success(emp.is_active ? "Empleado desactivado" : "Empleado activado");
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
      toast.success("Invitación reenviada", {
        description: `Se envió un nuevo enlace a ${emp.email}`,
      });
    } catch (error: any) {
      toast.error("No se pudo reenviar", {
        description: error?.message || "Intenta nuevamente.",
      });
    }
  };

  const handleDeletePendingInvitationEmployee = async (emp: Employee) => {
    if (!canDeactivateEmployees) {
      toast.error("No tienes permisos para eliminar invitaciones");
      return;
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }

    const prev = getEmployeesCache();
    setEmployeesCache(prev.filter((e) => e.id !== emp.id));
    setIsSaving(true);
    const { error } = await deletePendingInvitation(emp.id, currentEmployee.id);
    setIsSaving(false);
    if (error) {
      setEmployeesCache(prev);
      toast.error(error.message || "No se pudo eliminar la invitación");
      return;
    }

    toast.success("Invitación eliminada");
    setPendingDeletionEmployee(null);
    refreshEmployees();
  };

  const handleChangeEmployeePin = async () => {
    if (!pinEmployee) return;
    if (!canChangeEmployeePin) {
      toast.error("No tienes permisos para cambiar el PIN");
      return;
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }
    if (!/^\d{4}$/.test(pinValue)) {
      toast.error("El PIN debe completar 6 dígitos");
      return;
    }
    if (!/^\d{2}$/.test(fixedPinDigits)) {
      toast.error("No se pudo generar el prefijo del PIN");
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
      toast.error(error.message || "No se pudo cambiar el PIN");
      return;
    }

    toast.success("PIN actualizado");
    setPinEmployee(null);
    setPinValue("");
    setFixedPinDigits("");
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

  if (!employeePermissions.view) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          Tu rol no tiene permisos para ver empleados.
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 gap-4 flex h-full flex-col w-full">
      <Alert className="bg-muted/20 border-border/70">
        {isPosLockEnabled ? (
          <IconLock className="size-4 text-foreground" />
        ) : (
          <IconLockOpen className="size-4 text-muted-foreground" />
        )}
        <AlertTitle className="flex items-center gap-2">
          <span>POS lock</span>
        </AlertTitle>
        <AlertDescription className="max-w-[72ch]">
          {isPosLockEnabled ? (
            <p>El POS está protegido por PIN.</p>
          ) : (
            <p>
              Protege el acceso al POS pidiendo PIN para identificar quién usa
              la caja. Se activa automáticamente cuando hay 2 o más empleados
              activos. Con 1 empleado activo, se mantiene desactivado.
            </p>
          )}
        </AlertDescription>
      </Alert>

      <GenericExpandableList<Employee>
        items={employees}
        identifier={(e) => e.id}
        mainInfo={{
          title: (e) => e.full_name,
          subtitle: (e) => (canViewFullPII ? e.email : maskEmail(e.email)),
          mobileSubtitle: (e) => e.role,
          image: (e) => e.photo,
          showImageContainer: false,
          fallbackIcon: <IconUserSquare className="text-muted-foreground/50" />,
        }}
        columns={[
          {
            label: "Rol",
            render: (e) => e.role,
          },
          {
            label: "Teléfono",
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
            {e.invitation_status === "pending"
              ? "Pendiente"
              : e.is_fired
                ? "Despedido"
                : e.is_active
                  ? "Activo"
                  : "Inactivo"}
          </Badge>
        )}
        actions={[
          {
            label: () => "Editar empleado",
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
            label: () => "Reenviar invitación",
            icon: () => <IconUserCog className="size-4" />,
            onClick: (item) => {
              handleResendInvitation(item);
            },
            hidden: (item) => item.invitation_status !== "pending",
          },
          {
            label: () => "Eliminar invitación",
            icon: () => <IconTrash className="size-4" />,
            variant: () => "destructive",
            onClick: (item) => {
              setPendingDeletionEmployee(item);
            },
            hidden: (item) =>
              item.invitation_status !== "pending" ||
              !canDeactivateEmployees,
          },
          {
            label: () => "Cambiar rol",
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
            label: () => "Cambiar PIN",
            icon: () => <IconKey className="size-4" />,
            onClick: (item) => {
              setPinEmployee(item);
              setPinValue("");
              regenerateFixedPinDigits();
            },
            hidden: (item) =>
              item.invitation_status !== "accepted" ||
              !item.is_active ||
              !!item.is_fired ||
              !canChangeEmployeePin,
          },
          {
            label: (item) => (item.is_active ? "Desactivar" : "Activar"),
            icon: () => <IconPower className="size-4" />,
            variant: (item) => (item.is_active ? "destructive" : "default"),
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
        ]}
        detailGroups={[
          {
            items: [
              {
                label: "Email",
                render: (e) => (canViewFullPII ? e.email : maskEmail(e.email)),
              },
              {
                label: "Acceso",
                render: (e) =>
                  e.invitation_status === "pending"
                    ? "Pendiente de activación"
                    : "Activo",
              },
            ],
          },
          {
            items: [
              {
                label: "Estado laboral",
                render: (e) => (e.is_fired ? "Despedido" : "Vigente"),
              },
              {
                label: "Segundo Tel.",
                render: (e) =>
                  canViewFullPII
                    ? e.second_phone_number || "-"
                    : maskPhone(e.second_phone_number || null),
              },
              {
                label: "Requiere PIN",
                render: (e) => (e.requieres_pin_cash_register ? "Si" : "No"),
              },
            ],
          },
          {
            items: [
              {
                label: "ID interno",
                render: (e) => (canViewFullPII ? e.internal_id || "-" : "••••••"),
              },
              {
                label: "PIN asignado",
                render: (e) => (canViewFullPII ? (e.pin_hash ? "Si" : "No") : "••••"),
              },
              {
                label: "Última Conexión",
                render: () => (canViewFullPII ? "-" : "••••"),
              },
              {
                label: "Fecha Ingreso",
                render: (e) =>
                  canViewFullPII
                    ? new Date(e.created_at).toLocaleDateString()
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
            <DialogTitle>Editar empleado</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                Nombre completo
              </div>
              <Input
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Teléfono</div>
              <Input
                value={phoneValue}
                onChange={(e) => setPhoneValue(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                Segundo teléfono
              </div>
              <Input
                value={secondPhoneValue}
                onChange={(e) => setSecondPhoneValue(e.target.value)}
              />
            </div>
            {editingEmployee?.role !== "owner" && (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={requiresPin}
                  onCheckedChange={(v) => setRequiresPin(!!v)}
                />
                <span className="text-sm text-muted-foreground">
                  Requiere PIN para caja
                </span>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setEditingEmployee(null)}
              >
                Cancelar
              </Button>
              <Button onClick={handleEditEmployee} disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar"}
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
            <DialogTitle>Cambiar rol</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Rol</div>
              <Select value={roleValue} onValueChange={setRoleValue}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="cashier">Cashier</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRoleEmployee(null)}>
                Cancelar
              </Button>
              <Button onClick={handleChangeRole} disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar"}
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
            <DialogTitle>Desactivar empleado</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>¿Estás seguro de desactivar a {toggleEmployee?.full_name}?</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setToggleEmployee(null)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  toggleEmployee && handleToggleEmployee(toggleEmployee)
                }
                disabled={isSaving}
              >
                {isSaving ? "Desactivando..." : "Desactivar"}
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
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cambiar PIN</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Nuevo PIN para {pinEmployee?.full_name}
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
              Los primeros 2 dígitos son predefinidos.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setPinEmployee(null);
                  setPinValue("");
                  setFixedPinDigits("");
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleChangeEmployeePin}
                disabled={isSaving || pinValue.length !== 4}
              >
                {isSaving ? "Guardando..." : "Guardar"}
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
            <DialogTitle>Eliminar invitación pendiente</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>
              ¿Eliminar la invitación pendiente de{" "}
              {pendingDeletionEmployee?.full_name}?
            </p>
            <p>Esta acción no se puede deshacer.</p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setPendingDeletionEmployee(null)}
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  pendingDeletionEmployee &&
                  handleDeletePendingInvitationEmployee(pendingDeletionEmployee)
                }
                disabled={isSaving}
              >
                {isSaving ? "Eliminando..." : "Eliminar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
