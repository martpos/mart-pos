"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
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
import { useTranslation } from "react-i18next";
import { MailIcon, UserIcon } from "lucide-react";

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
  const { t } = useTranslation("app-store-employees");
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
        t("create.limitReached", {
          used: employeeLimit.used,
          limit: employeeLimit.limit,
        }),
      );
      return;
    }
    if (!isValid) {
      toast.error(t("create.completeRequired"));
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
        toast.warning(t("create.employeeCreated"), {
          description: t("create.invitationNotSent"),
        });
      } else {
        toast.success(t("create.employeeCreated"), {
          description: t("create.invitationSent"),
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
      toast.error(t("create.creationFailed"), {
        description: error?.message,
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("create.title")}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {t("create.description")}
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">{t("create.fullName")}</div>
            <InputGroup>
              <InputGroupInput
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t("create.fullNamePlaceholder")}
              />
              <InputGroupAddon align="inline-start">
                <UserIcon className="size-4" />
              </InputGroupAddon>
            </InputGroup>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">{t("create.email")}</div>
            <InputGroup>
              <InputGroupInput
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("create.emailPlaceholder")}
              />
              <InputGroupAddon align="inline-start">
                <MailIcon className="size-4" />
              </InputGroupAddon>
            </InputGroup>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">{t("create.role")}</div>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as "admin" | "cashier")}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("create.rolePlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">{t("roles.admin")}</SelectItem>
                <SelectItem value="cashier">{t("roles.cashier")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">{t("create.pinLabel")}</div>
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
                ? t("create.pinHintFirst")
                : t("create.pinHintLast")}
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("actions.cancel")}
            </Button>
            <Button onClick={handleSubmit} disabled={!isValid || isPending}>
              {isPending ? t("actions.creating") : t("actions.createEmployee")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
