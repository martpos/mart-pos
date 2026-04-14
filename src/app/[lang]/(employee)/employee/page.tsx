"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PageTitle,
  CardTitle,
  Text,
  SectionTitle,
} from "@/components/common/typography";
import { LanguageChanger } from "@/components/common/language-changer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { clearStoreScopedClientData } from "@/lib/auth/clear-store-scoped-client-data";
import { createClient } from "@/lib/supabase/client";
import { usePOSSession } from "@features/pos";
import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearActiveStoreSessionAction } from "@features/stores";
import { useStore } from "@features/stores";
import { useEmployeeActions } from "@features/employees";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

export default function EmployeePage() {
  const { t } = useTranslation("app-employee");
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params.lang[0]
    : (params?.lang as string | undefined) || "es";

  const stores = useStore((state) => state.stores);
  const activeStore = useStore((state) => state.activeStore);
  const setActiveStore = useStore((state) => state.setActiveStore);
  const fetchStores = useStore((state) => state.fetchStores);
  const isLoaded = useStore((state) => state.isLoaded);
  const canSwitchStore = stores.length > 1;

  const { currentEmployee } = usePOSSession();
  const { changeEmployeePin } = useEmployeeActions();

  const [openPinDialog, setOpenPinDialog] = useState(false);
  const [pinValue, setPinValue] = useState("");
  const [fixedPinDigits, setFixedPinDigits] = useState("");
  const [isSavingPin, setIsSavingPin] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);

  useEffect(() => {
    if (isLoaded) return;
    void fetchStores();
  }, [isLoaded, fetchStores]);

  const handleStoreChange = async (storeId: string) => {
    const selected = stores.find((store) => store.id === storeId);
    if (!selected) return;
    await Promise.allSettled([
      clearStoreScopedClientData(),
      clearPosEmployeeSessionAction(),
    ]);
    queryClient.clear();
    setActiveStore(selected);
  };

  const storeDisplayName = activeStore?.name || t("fallbacks.noStoreSelected");
  const employeeDisplayName =
    activeStore?.name_employee || t("fallbacks.employee");
  const employeeRoleValue = activeStore?.employee_role || "cashier";
  const employeeRoleLabel = t(`roles.${employeeRoleValue}`, {
    defaultValue: employeeRoleValue,
  });

  const regenerateFixedPinDigits = () => {
    const a = Math.floor(Math.random() * 10);
    const b = Math.floor(Math.random() * 10);
    setFixedPinDigits(`${a}${b}`);
  };

  const handlePinSave = async () => {
    if (!currentEmployee?.id) {
      toast.error(t("toasts.employeeNotIdentified"));
      return;
    }
    if (!/^\d{4}$/.test(pinValue)) {
      toast.error(t("toasts.pinMustBe4Digits"));
      return;
    }
    if (!/^\d{2}$/.test(fixedPinDigits)) {
      toast.error(t("toasts.pinPrefixFailed"));
      return;
    }
    const fullPin = `${fixedPinDigits}${pinValue}`;

    setIsSavingPin(true);
    const { error } = await changeEmployeePin(
      currentEmployee.id,
      fullPin,
      currentEmployee.id,
    );
    setIsSavingPin(false);

    if (error) {
      toast.error(error.message || t("toasts.pinUpdateError"));
      return;
    }

    setOpenPinDialog(false);
    setPinValue("");
    setFixedPinDigits("");
    toast.success(t("toasts.pinUpdated"));
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const supabase = createClient();

      await clearClientPOSData();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);

      await supabase.auth.signOut();

      toast.success(t("toasts.logoutSuccess"));
      setOpenLogoutDialog(false);
      router.replace(`/${lang}`);
      router.refresh();
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error(t("toasts.logoutError"));
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Image
                src="/logo-light.svg"
                alt="Mart POS"
                width={24}
                height={24}
                className="invert dark:invert-0"
              />
              <PageTitle>{t("page.title")}</PageTitle>
            </div>
            <div className="relative size-9 overflow-hidden rounded-md border bg-muted">
              {activeStore?.logo_url ? (
                <Image
                  src={activeStore.logo_url}
                  alt={storeDisplayName}
                  fill
                  unoptimized={shouldBypassNextImageOptimization(
                    activeStore.logo_url,
                  )}
                  className="object-cover"
                />
              ) : null}
            </div>
          </div>
          <div className="space-y-1">
            <CardTitle>{storeDisplayName}</CardTitle>
            <Text variant="muted">{employeeDisplayName}</Text>
            <Text variant="caption" className="uppercase">
              {t("labels.role")}: {employeeRoleLabel}
            </Text>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="general">
            <TabsList variant="line" className="w-full justify-start">
              <TabsTrigger value="general" className="cursor-pointer">
                {t("tabs.general")}
              </TabsTrigger>
              <TabsTrigger value="settings" className="cursor-pointer">
                {t("tabs.settings")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="mt-4 space-y-5">
              <div className="space-y-2">
                <SectionTitle>{t("sections.employeeData.title")}</SectionTitle>
                <Text variant="caption">
                  {t("sections.employeeData.description")}
                </Text>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Text variant="caption">{t("labels.employee")}</Text>
                    <Text weight="medium">{employeeDisplayName}</Text>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <Text variant="caption">{t("labels.store")}</Text>
                    <Text weight="medium">{storeDisplayName}</Text>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <Text variant="caption">{t("labels.role")}</Text>
                    <Text weight="medium" className="uppercase">
                      {employeeRoleLabel}
                    </Text>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <SectionTitle>{t("sections.pin.title")}</SectionTitle>
                <Text variant="caption">{t("sections.pin.description")}</Text>
                <Dialog
                  open={openPinDialog}
                  onOpenChange={(next) => {
                    setOpenPinDialog(next);
                    if (next) {
                      setPinValue("");
                      regenerateFixedPinDigits();
                    } else {
                      setPinValue("");
                      setFixedPinDigits("");
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <Button type="button" className="cursor-pointer">
                      {t("actions.changePin")}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>{t("sections.pin.dialogTitle")}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Text variant="muted">
                        {t("sections.pin.newPinFor", {
                          name: employeeDisplayName,
                        })}
                      </Text>
                      <InputOTP
                        autoComplete="off"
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
                      <Text variant="caption">
                        {t("sections.pin.fixedDigitsHint")}
                      </Text>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          className="cursor-pointer"
                          onClick={() => {
                            setOpenPinDialog(false);
                            setPinValue("");
                            setFixedPinDigits("");
                          }}
                        >
                          {t("actions.cancel")}
                        </Button>
                        <Button
                          type="button"
                          className="cursor-pointer"
                          onClick={handlePinSave}
                          disabled={isSavingPin || pinValue.length !== 4}
                        >
                          {isSavingPin
                            ? t("actions.saving")
                            : t("actions.save")}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="mt-4 space-y-5">
              <div className="space-y-2">
                <SectionTitle>{t("sections.language.title")}</SectionTitle>
                <Text variant="caption">
                  {t("sections.language.description")}
                </Text>
                <LanguageChanger />
              </div>

              {canSwitchStore ? (
                <div className="space-y-2">
                  <SectionTitle>{t("sections.changeStore.title")}</SectionTitle>
                  <Text variant="caption">
                    {t("sections.changeStore.description")}
                  </Text>
                  <Select
                    value={activeStore?.id}
                    onValueChange={(value) => void handleStoreChange(value)}
                    disabled={!stores.length}
                  >
                    <SelectTrigger className="w-full cursor-pointer">
                      <SelectValue
                        placeholder={t("sections.changeStore.placeholder")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {stores.map((store) => (
                        <SelectItem key={store.id} value={store.id}>
                          {store.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}

              <div className="space-y-2">
                <SectionTitle>{t("sections.session.title")}</SectionTitle>
                <Text variant="caption">
                  {t("sections.session.description")}
                </Text>
                <AlertDialog
                  open={openLogoutDialog}
                  onOpenChange={(next) =>
                    !isLoggingOut && setOpenLogoutDialog(next)
                  }
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      className="cursor-pointer"
                    >
                      {t("actions.logout")}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t("sections.session.dialogTitle")}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("sections.session.dialogDescription")}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={isLoggingOut}>
                        {t("actions.cancel")}
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={(event) => {
                          event.preventDefault();
                          void handleLogout();
                        }}
                        disabled={isLoggingOut}
                        className="cursor-pointer"
                      >
                        {isLoggingOut
                          ? t("actions.loggingOut")
                          : t("actions.logout")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
