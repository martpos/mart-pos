"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { usePOSSession } from "@features/pos";
import { getRolePanelRoute } from "@features/pos";
import { useEmployees } from "@features/employees";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  getStoredPOSDeviceConfig,
  setPreferredDeviceEntryMode,
} from "@features/pos";
import { useStore } from "@features/stores";

export default function StorePage() {
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";
  const { currentEmployee, hasHydrated } = usePOSSession();
  const storeId = useStore((state) => state.activeStore?.id);
  const {
    data: employees = [],
    isLoading: isEmployeesLoading,
    isFetching: isEmployeesFetching,
    status: employeesStatus,
  } = useEmployees(storeId);
  const [isResolved, setIsResolved] = useState(false);
  const [rememberChoice, setRememberChoice] = useState(true);

  const panelPath = useMemo(
    () => getRolePanelRoute(currentEmployee?.role),
    [currentEmployee?.role],
  );

  useEffect(() => {
    if (!hasHydrated) return;
    if (!storeId) return;
    const employeesResolved =
      (employeesStatus === "success" || employeesStatus === "error") &&
      !isEmployeesLoading &&
      !isEmployeesFetching;
    if (!employeesResolved) return;

    const stored = getStoredPOSDeviceConfig();
    if (!stored) {
      const activeEmployeesCount = employees.filter(
        (employee) => employee?.is_active && !employee?.is_fired,
      ).length;

      if (activeEmployeesCount <= 1) {
        setPreferredDeviceEntryMode("pos");
        router.replace(`/${lang}/sell`);
        return;
      }

      setIsResolved(true);
      return;
    }

    if (stored.preferredEntryMode === "pos") {
      router.replace(`/${lang}/sell`);
      return;
    }

    router.replace(`/${lang}${panelPath}`);
  }, [
    employees,
    employeesStatus,
    hasHydrated,
    isEmployeesFetching,
    isEmployeesLoading,
    lang,
    panelPath,
    router,
    storeId,
  ]);

  const handleSelectMode = (mode: "pos" | "admin") => {
    if (rememberChoice) {
      setPreferredDeviceEntryMode(mode);
    }
    if (mode === "pos") {
      router.replace(`/${lang}/sell`);
      return;
    }
    router.replace(`/${lang}${panelPath}`);
  };

  if (!hasHydrated || !isResolved) {
    return null;
  }

  return (
    <AlertDialog open onOpenChange={() => {}}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Como deseas usar este dispositivo?</AlertDialogTitle>
          <AlertDialogDescription>
            Elige el modo principal para este navegador. Puedes cambiarlo luego.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-3">
          <Button
            className="w-full justify-start"
            size="lg"
            onClick={() => handleSelectMode("pos")}
          >
            POS operativo
          </Button>
          <Button
            className="w-full justify-start"
            variant="outline"
            size="lg"
            onClick={() => handleSelectMode("admin")}
          >
            Administracion
          </Button>
        </div>
        <AlertDialogFooter className="items-start justify-start">
          <div className="flex items-center gap-2 pt-1">
            <Checkbox
              id="remember-device-mode"
              checked={rememberChoice}
              onCheckedChange={(checked) => setRememberChoice(checked === true)}
            />
            <Label htmlFor="remember-device-mode">Recordar en este dispositivo</Label>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
