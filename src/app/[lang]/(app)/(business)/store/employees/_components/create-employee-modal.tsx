"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { useCreateEmployee } from "@/hooks/pos/use-create-employee";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { useBillingUsageStore } from "@/hooks/use-billing-usage-store";

interface CreateEmployeeModalProps {
  storeId: string;
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateEmployeeModal({
  storeId,
  children,
  open: openProp,
  onOpenChange,
}: CreateEmployeeModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "cashier">("cashier");
  const [userPin, setUserPin] = useState("");
  const [fixedMode, setFixedMode] = useState<"first" | "last">("first");
  const { currentEmployee } = usePOSSession();
  const employeeLimit = usePlanLimit("employees");
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);
  const [fixedDigits, setFixedDigits] = useState("");

  const { createEmployee, isPending } = useCreateEmployee();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string) || "es";
  const open = openProp ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const displayPin = useMemo(() => {
    if (!fixedDigits) return userPin;
    return fixedMode === "first"
      ? `${fixedDigits}${userPin}`
      : `${userPin}${fixedDigits}`;
  }, [fixedDigits, fixedMode, userPin]);

  const fixedIndices = useMemo(() => {
    return fixedMode === "first" ? new Set([0, 1]) : new Set([4, 5]);
  }, [fixedMode]);

  const isValid = useMemo(() => {
    return (
      fullName.trim().length >= 2 &&
      /\S+@\S+\.\S+/.test(email) &&
      userPin.length === 4 &&
      fixedDigits.length === 2
    );
  }, [fullName, email, userPin, fixedDigits]);

  const regenerateFixedDigits = () => {
    const a = Math.floor(Math.random() * 10);
    const b = Math.floor(Math.random() * 10);
    setFixedDigits(`${a}${b}`);
  };

  useEffect(() => {
    if (!open) {
      setFullName("");
      setEmail("");
      setRole("cashier");
      setUserPin("");
      return;
    }
    setUserPin("");
    regenerateFixedDigits();
  }, [open]);

  async function handleSubmit() {
    if (employeeLimit.hasLimit && employeeLimit.reached) {
      toast.error(
        `Límite de empleados alcanzado (${employeeLimit.used} de ${employeeLimit.limit}).`,
      );
      return;
    }
    if (!isValid) {
      toast.error("Completa los campos requeridos");
      return;
    }

    try {
      const result = await createEmployee({
        storeId,
        fullName,
        email,
        role,
        pin: displayPin,
        lang,
        employee_id: currentEmployee?.id!,
      });
      if (result?.inviteError) {
        toast.warning("Empleado creado", {
          description:
            "La invitación no pudo enviarse. Puedes reintentar desde el correo.",
        });
      } else {
        toast.success("Empleado creado", {
          description: "La invitación fue enviada y quedará pendiente.",
        });
      }
      if (usageData) {
        setBillingUsage({
          ...usageData,
          usage: {
            ...usageData.usage,
            employees: usageData.usage.employees + 1,
          },
        });
      }
      setOpen(false);
      setFixedMode((prev) => (prev === "first" ? "last" : "first"));
    } catch (error: any) {
      toast.error("No se pudo crear el empleado", {
        description: error?.message,
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nuevo empleado</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Crea la invitación y el empleado quedará listo para activarse.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Nombre completo</div>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ej. Laura Martínez"
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Email</div>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@tienda.com"
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Rol</div>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as "admin" | "cashier")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="cashier">Cajero</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">PIN (6 dígitos)</div>
            <InputOTP
              maxLength={6}
              value={displayPin}
              onChange={(value) => {
                const cleaned = value.replace(/\D/g, "");
                if (fixedMode === "first") {
                  setUserPin(cleaned.slice(2, 6));
                } else {
                  setUserPin(cleaned.slice(0, 4));
                }
              }}
              containerClassName="justify-start"
            >
              <InputOTPGroup>
                {Array.from({ length: 6 }).map((_, index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className={
                      fixedIndices.has(index)
                        ? "bg-muted/60 text-muted-foreground border-muted-foreground/30 font-medium"
                        : undefined
                    }
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <p className="text-xs text-muted-foreground">
              {fixedMode === "first"
                ? "Los primeros 2 dígitos se asignan automáticamente."
                : "Los últimos 2 dígitos se asignan automáticamente."}
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={!isValid || isPending}>
              {isPending ? "Creando..." : "Crear empleado"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
