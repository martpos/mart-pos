"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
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
import { PageTitle, CardTitle, Text, SectionTitle } from "@/components/typography";
import { LanguageChanger } from "@/components/language-changer";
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
import { createClient } from "@/lib/supabase/client";
import { getRolePanelRoute } from "@/lib/pos-role-access";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { clearPosEmployeeSessionAction } from "@/pos/actions/employees";
import { clearActiveStoreSessionAction } from "@/pos/actions/store/clear-active-store-session";
import { useStore } from "@/pos/hooks/use-stores";
import { useEmployeeActions } from "@/pos/hooks/use-employee-actions";

export default function EmployeePage() {
  const router = useRouter();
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

  useEffect(() => {
    const role = activeStore?.employee_role;
    if (!role || role === "cashier") return;
    const panelRoute = getRolePanelRoute(role);
    router.replace(`/${lang}${panelRoute}`);
  }, [activeStore?.employee_role, lang, router]);

  const handleStoreChange = (storeId: string) => {
    const selected = stores.find((store) => store.id === storeId);
    if (!selected) return;
    setActiveStore(selected);
  };

  const storeDisplayName = activeStore?.name || "Sin tienda seleccionada";
  const employeeDisplayName = activeStore?.name_employee || "Empleado";
  const employeeRoleLabel = activeStore?.employee_role || "cashier";

  const regenerateFixedPinDigits = () => {
    const a = Math.floor(Math.random() * 10);
    const b = Math.floor(Math.random() * 10);
    setFixedPinDigits(`${a}${b}`);
  };

  const handlePinSave = async () => {
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado.");
      return;
    }
    if (!/^\d{4}$/.test(pinValue)) {
      toast.error("El PIN debe completar 6 dígitos.");
      return;
    }
    if (!/^\d{2}$/.test(fixedPinDigits)) {
      toast.error("No se pudo generar el prefijo del PIN.");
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
      toast.error(error.message || "No se pudo actualizar el PIN.");
      return;
    }

    setOpenPinDialog(false);
    setPinValue("");
    setFixedPinDigits("");
    toast.success("PIN actualizado correctamente.");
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
      setOpenLogoutDialog(false);
      toast.success("Sesión cerrada correctamente.");
      router.replace(`/${lang}/login`);
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("No se pudo cerrar la sesión.");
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
              <PageTitle>Portal de empleado</PageTitle>
            </div>
            <div className="relative size-9 overflow-hidden rounded-md border bg-muted">
              {activeStore?.logo_url ? (
                <Image
                  src={activeStore.logo_url}
                  alt={storeDisplayName}
                  fill
                  className="object-cover"
                />
              ) : null}
            </div>
          </div>
          <div className="space-y-1">
            <CardTitle>{storeDisplayName}</CardTitle>
            <Text variant="muted">{employeeDisplayName}</Text>
            <Text variant="caption" className="uppercase">
              Rol: {employeeRoleLabel}
            </Text>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="general">
            <TabsList variant="line" className="w-full justify-start">
              <TabsTrigger value="general" className="cursor-pointer">
                General
              </TabsTrigger>
              <TabsTrigger value="settings" className="cursor-pointer">
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="mt-4 space-y-5">
              <div className="space-y-2">
                <SectionTitle>Datos del empleado</SectionTitle>
                <Text variant="caption">
                  Estos son tus datos básicos dentro de la tienda activa.
                </Text>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Text variant="caption">Empleado</Text>
                    <Text weight="medium">{employeeDisplayName}</Text>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <Text variant="caption">Tienda</Text>
                    <Text weight="medium">{storeDisplayName}</Text>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <Text variant="caption">Rol</Text>
                    <Text weight="medium" className="uppercase">
                      {employeeRoleLabel}
                    </Text>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <SectionTitle>Cambiar PIN</SectionTitle>
                <Text variant="caption">
                  Este PIN lo usarás en el sistema POS, así que es importante
                  recordarlo.
                </Text>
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
                      Cambiar PIN
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Cambiar PIN</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Text variant="muted">
                        Nuevo PIN para {employeeDisplayName}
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
                        Los primeros 2 dígitos son predefinidos.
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
                          Cancelar
                        </Button>
                        <Button
                          type="button"
                          className="cursor-pointer"
                          onClick={handlePinSave}
                          disabled={isSavingPin || pinValue.length !== 4}
                        >
                          {isSavingPin ? "Guardando..." : "Guardar"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="mt-4 space-y-5">
              <div className="space-y-2">
                <SectionTitle>Idioma</SectionTitle>
                <Text variant="caption">
                  Cambia el idioma visible de tu interfaz.
                </Text>
                <LanguageChanger />
              </div>

              {canSwitchStore ? (
                <div className="space-y-2">
                  <SectionTitle>Cambiar tienda</SectionTitle>
                  <Text variant="caption">
                    Selecciona la tienda donde vas a operar.
                  </Text>
                  <Select
                    value={activeStore?.id}
                    onValueChange={handleStoreChange}
                    disabled={!stores.length}
                  >
                    <SelectTrigger className="w-full cursor-pointer">
                      <SelectValue placeholder="Selecciona una tienda" />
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
                <SectionTitle>Sesión</SectionTitle>
                <Text variant="caption">
                  Cierra tu sesión cuando termines para proteger tu acceso.
                </Text>
                <AlertDialog
                  open={openLogoutDialog}
                  onOpenChange={(next) => !isLoggingOut && setOpenLogoutDialog(next)}
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      className="cursor-pointer"
                    >
                      Cerrar sesión
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Se limpiarán los datos locales del POS en este dispositivo.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={isLoggingOut}>
                        Cancelar
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={(event) => {
                          event.preventDefault();
                          void handleLogout();
                        }}
                        disabled={isLoggingOut}
                        className="cursor-pointer"
                      >
                        {isLoggingOut ? "Cerrando..." : "Cerrar sesión"}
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
