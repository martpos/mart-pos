"use client";

import {
  Text,
  CardTitle as TypoCardTitle,
} from "@/components/common/typography";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEmployees } from "@features/employees";
import {
  POS_DEFAULT_AUTO_LOCK_TIMEOUT_SECONDS,
  usePOSDeviceMode,
} from "@features/pos";
import { useStore } from "@features/stores";
import {
  IconBriefcase,
  IconExternalLink,
  IconInfoCircle,
  IconShield,
  IconShieldCheck,
  IconShieldLock,
  IconShieldOff,
  IconUser,
  IconUsersGroup,
} from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";

const TIMEOUT_OPTIONS = [10, 30, 60] as const;

function formatTimeoutLabel(seconds: number, t: TFunction) {
  if (seconds < 60)
    return t("deviceSettings.autoLockSeconds", {
      count: seconds,
      defaultValue: "{{count}} segundos",
    });
  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    return t("deviceSettings.autoLockMinutes", {
      count: mins,
      defaultValue: "{{count}} min",
    });
  }
  const hours = (seconds / 3600).toFixed(1);
  return `${hours} h`;
}

export function DeviceSecuritySettingsCard() {
  const { t } = useTranslation("app-general-settings");
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params.lang[0]
    : (params?.lang as string | undefined) || "es";
  const activeStore = useStore((state) => state.activeStore);
  const storesHydrated = useStore((state) => state._hasHydrated);
  const storeId = activeStore?.id;
  const role = activeStore?.employee_role;
  const {
    data: employees = [],
    isLoading,
    isFetching,
    status,
  } = useEmployees(storeId);
  const { config, update } = usePOSDeviceMode();

  const activeEmployeesCount = useMemo(
    () =>
      employees.filter((employee) => employee?.is_active && !employee?.is_fired)
        .length,
    [employees],
  );

  const employeesResolved =
    Boolean(storeId) &&
    (status === "success" || status === "error") &&
    !isLoading &&
    !isFetching;

  const isOwner = role === "owner";
  const isAdmin = role === "admin";
  const canShowSettings =
    storesHydrated &&
    employeesResolved &&
    (isOwner || isAdmin) &&
    activeEmployeesCount > 1;
  const isAdminEntryMode = config.preferredEntryMode === "admin";
  const [rulesOpen, setRulesOpen] = useState(false);

  if (!canShowSettings) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardAction>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9"
            aria-label={t("deviceSettings.rules.open", {
              defaultValue: "Como funciona",
            })}
            title={t("deviceSettings.rules.open", {
              defaultValue: "Como funciona",
            })}
            onClick={() => setRulesOpen(true)}
          >
            <IconInfoCircle className="size-4" />
          </Button>
        </CardAction>
        <TypoCardTitle>
          {t("deviceSettings.title", {
            defaultValue: "Seguridad y modo del dispositivo",
          })}
        </TypoCardTitle>
        <Text variant="muted">
          {t("deviceSettings.description", {
            defaultValue:
              "Define como funciona este dispositivo para POS y administracion.",
          })}
        </Text>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel className="items-center">
              {t("deviceSettings.entryMode", {
                defaultValue: "Modo del dispositivo",
              })}
            </FieldLabel>
            <Select
              value={config.preferredEntryMode}
              onValueChange={(value) => {
                if (value !== "pos" && value !== "admin") return;
                if (value === "admin") {
                  update({
                    preferredEntryMode: "admin",
                    usageMode: "personal",
                    requireEmployeePin: false,
                  });
                  return;
                }
                const isMultiEmployee = activeEmployeesCount > 1;
                update({
                  preferredEntryMode: "pos",
                  usageMode: isMultiEmployee ? "shared" : "personal",
                  requireEmployeePin: isMultiEmployee,
                });
              }}
            >
              <SelectTrigger className="w-full h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pos">
                  <span className="flex items-center gap-2">
                    <IconBriefcase className="size-4 text-muted-foreground" />
                    {t("deviceSettings.entryModeOptions.pos", {
                      defaultValue: "POS operativo",
                    })}
                  </span>
                </SelectItem>
                <SelectItem value="admin">
                  <span className="flex items-center gap-2">
                    <IconShieldLock className="size-4 text-muted-foreground" />
                    {t("deviceSettings.entryModeOptions.admin", {
                      defaultValue: "Administracion",
                    })}
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel className="items-center">
              {t("deviceSettings.usageMode", {
                defaultValue: "Uso del terminal",
              })}
            </FieldLabel>
            <Select
              value={config.usageMode}
              onValueChange={(value) => {
                if (isAdminEntryMode) return;
                if (value !== "shared" && value !== "personal") return;
                update({
                  usageMode: value,
                  requireEmployeePin: value === "shared",
                  preferredEntryMode:
                    value === "personal" ? "pos" : config.preferredEntryMode,
                });
              }}
              disabled={isAdminEntryMode}
            >
              <SelectTrigger className="w-full h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">
                  <span className="flex items-center gap-2">
                    <IconUser className="size-4 text-muted-foreground" />
                    {t("deviceSettings.usageModeOptions.personal", {
                      defaultValue: "Uso personal",
                    })}
                  </span>
                </SelectItem>
                <SelectItem value="shared">
                  <span className="flex items-center gap-2">
                    <IconUsersGroup className="size-4 text-muted-foreground" />
                    {t("deviceSettings.usageModeOptions.shared", {
                      defaultValue: "Compartido",
                    })}
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldDescription>
              {isAdminEntryMode
                ? t("deviceSettings.usageModeLockedByAdminHint", {
                    defaultValue:
                      "En modo administracion, el uso del terminal siempre es personal.",
                  })
                : t("deviceSettings.usageModeHint", {
                    defaultValue:
                      "Uso compartido activa bloqueo por PIN y cambio rapido de empleado.",
                  })}
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel className="items-center">
              {t("deviceSettings.autoLock", {
                defaultValue: "Tiempo de bloqueo automatico",
              })}
            </FieldLabel>
            <Select
              value={String(config.autoLockTimeoutSeconds)}
              onValueChange={(value) => {
                const seconds = Number(value);
                if (!Number.isFinite(seconds)) return;
                update({ autoLockTimeoutSeconds: seconds });
              }}
              disabled={config.usageMode === "personal"}
            >
              <SelectTrigger className="w-full h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIMEOUT_OPTIONS.map((seconds) => {
                  const isShortest = seconds === TIMEOUT_OPTIONS[0];
                  const isRecommended =
                    seconds === POS_DEFAULT_AUTO_LOCK_TIMEOUT_SECONDS;
                  const SecurityIcon = isShortest
                    ? IconShieldCheck
                    : isRecommended
                      ? IconShield
                      : IconShieldOff;
                  const securityLabel = isShortest
                    ? t("deviceSettings.autoLockMostSecure", {
                        label: formatTimeoutLabel(seconds, t),
                        defaultValue: "{{label}} — Muy seguro",
                      })
                    : isRecommended
                      ? t("deviceSettings.autoLockRecommended", {
                          label: formatTimeoutLabel(seconds, t),
                          defaultValue: "{{label}} — Recomendado",
                        })
                      : t("deviceSettings.autoLockLessSecure", {
                          label: formatTimeoutLabel(seconds, t),
                          defaultValue: "{{label}} — Poco seguro",
                        });
                  return (
                    <SelectItem key={seconds} value={String(seconds)}>
                      <span className="flex items-center gap-2">
                        <SecurityIcon className="size-4 text-muted-foreground" />
                        {securityLabel}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
      </CardContent>
      <Dialog open={rulesOpen} onOpenChange={setRulesOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {t("deviceSettings.rules.title", {
                defaultValue: "Reglas de modo y seguridad",
              })}
            </DialogTitle>
            <DialogDescription>
              {t("deviceSettings.rules.description", {
                defaultValue:
                  "Estas reglas definen como funciona este dispositivo entre caja y administracion.",
              })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 pl-4 text-sm text-muted-foreground">
            <p>
              {t("deviceSettings.rules.r1", {
                defaultValue:
                  "1. Si eliges Administracion, el uso del terminal pasa a personal y no solicita PIN de caja.",
              })}
            </p>
            <p>
              {t("deviceSettings.rules.r2", {
                defaultValue:
                  "2. En uso personal no se muestra bloqueo POS ni cambio rapido de empleado.",
              })}
            </p>
            <p>
              {t("deviceSettings.rules.r3", {
                defaultValue:
                  "3. En uso compartido se activa bloqueo por PIN y cambio de empleado.",
              })}
            </p>
            <p>
              {t("deviceSettings.rules.r4", {
                defaultValue:
                  "4. El tiempo de espera define cuando el POS se bloquea por inactividad.",
              })}
            </p>
          </div>
          <div className="pt-1">
            <Button asChild variant="link" size="sm" className="px-0">
              <Link
                href={`/${lang}/blog/modo-dispositivo-seguridad-martpos`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("deviceSettings.rules.readMore", {
                  defaultValue: "Leer más",
                })}
                <IconExternalLink className="size-4!" />
              </Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
