"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/hooks/pos/use-stores";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import {
  invalidateStoreBusinessOverviewQuery,
  useStoreAccess,
} from "@/hooks/pos/use-store-access";
import { cn } from "@/lib/utils";
import { IconFlask2, IconWorld, IconExchange } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

export function EnvironmentSwitcher() {
  const { t } = useTranslation("app-sidebar");
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { environment, setEnvironment, hasHydrated } =
    useActiveStoreEnvironment(activeStoreId);
  const queryClient = useQueryClient();
  const storeAccess = useStoreAccess();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [confirmSandboxOpen, setConfirmSandboxOpen] = useState(false);
  const [confirmProductionOpen, setConfirmProductionOpen] = useState(false);

  const isReady = Boolean(activeStoreId) && hasHydrated;
  const isSandbox = environment === "sandbox";

  const handleSelectEnvironment = (
    nextEnvironment: "sandbox" | "production",
  ) => {
    if (nextEnvironment === environment) {
      setPopoverOpen(false);
      return;
    }

    if (nextEnvironment === "sandbox") {
      setConfirmSandboxOpen(true);
      return;
    }

    if (!storeAccess.canSwitchToProduction) {
      return;
    }

    setConfirmProductionOpen(true);
  };

  return (
    <>
      <Popover
        open={isReady ? popoverOpen : false}
        onOpenChange={(open) => {
          if (!isReady) return;
          setPopoverOpen(open);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            disabled={!isReady}
            aria-label={t("environment.openSwitcher")}
            title={t("environment.openSwitcher")}
          >
            <IconExchange className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                {t("environment.popoverTitle")}
              </span>
              <Badge variant={isSandbox ? "secondary" : "default"}>
                {isSandbox
                  ? t("environment.sandbox")
                  : t("environment.production")}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("environment.popoverDescription")}
            </p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleSelectEnvironment("sandbox")}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                isSandbox && "border-primary bg-primary/5",
              )}
            >
              <IconFlask2 className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div className="space-y-1">
                <div className="text-sm font-medium">
                  {t("environment.sandbox")}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("environment.sandboxDescription")}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectEnvironment("production")}
              disabled={!storeAccess.canSwitchToProduction}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                !storeAccess.canSwitchToProduction &&
                  "cursor-not-allowed opacity-60",
                !isSandbox && "border-primary bg-primary/5",
              )}
            >
              <IconWorld className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div className="space-y-1">
                <div className="text-sm font-medium">
                  {t("environment.production")}
                </div>
                <p className="text-xs text-muted-foreground">
                  {storeAccess.canSwitchToProduction
                    ? t("environment.productionDescription")
                    : t("environment.productionLockedDescription")}
                </p>
              </div>
            </button>
          </div>
        </PopoverContent>
      </Popover>

      <AlertDialog
        open={confirmSandboxOpen}
        onOpenChange={setConfirmSandboxOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("environment.confirmSandboxTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("environment.confirmSandboxDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("environment.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setEnvironment("sandbox");
                if (activeStoreId) {
                  await invalidateStoreBusinessOverviewQuery(
                    queryClient,
                    activeStoreId,
                  );
                }
                setConfirmSandboxOpen(false);
                setPopoverOpen(false);
              }}
            >
              {t("environment.confirmSandboxAction")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={confirmProductionOpen}
        onOpenChange={setConfirmProductionOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("environment.confirmProductionTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("environment.confirmProductionDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("environment.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setEnvironment("production");
                if (activeStoreId) {
                  await invalidateStoreBusinessOverviewQuery(
                    queryClient,
                    activeStoreId,
                  );
                }
                setConfirmProductionOpen(false);
                setPopoverOpen(false);
              }}
            >
              {t("environment.confirmProductionAction")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
