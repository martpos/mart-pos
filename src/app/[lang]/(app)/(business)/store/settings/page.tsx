"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StoreLogoPicker } from "@/components/store-logo-picker";
import { useStore } from "@/pos/hooks/use-stores";
import { useStoreById } from "@/pos/hooks/use-store-by-id";
import { useStoreSettingsActions } from "@/pos/hooks/use-store-settings-actions";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { useQueryClient } from "@tanstack/react-query";
import { CardTitle as TypoCardTitle, PageTitle, Text } from "@/components/typography";
import { toast } from "sonner";

export default function Page() {
  const activeStore = useStore((state) => state.activeStore);
  const updateActiveStore = useStore((state) => state.updateActiveStore);
  const { currentEmployee } = usePOSSession();
  const queryClient = useQueryClient();
  const storeId = activeStore?.id;
  const { data: singleStore, isLoading } = useStoreById(storeId);
  const { editStore, updateLogo } = useStoreSettingsActions();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [savingLogo, setSavingLogo] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);

  useEffect(() => {
    if (!singleStore) return;
    setName(singleStore.name || "");
    setPhone(singleStore.phone || "");
    setAddress(singleStore.address || "");
    setLogoPreview(singleStore.logo_url || null);
    setRemoveLogo(false);
  }, [singleStore]);

  const hasInfoChanges = useMemo(() => {
    if (!singleStore) return false;
    return (
      name.trim() !== (singleStore.name || "") ||
      phone.trim() !== (singleStore.phone || "") ||
      address.trim() !== (singleStore.address || "")
    );
  }, [singleStore, name, phone, address]);

  const hasLogoChanges = useMemo(() => {
    if (!singleStore) return false;
    if (removeLogo && singleStore.logo_url) return true;
    if (pendingLogoFile) return true;
    return false;
  }, [singleStore, removeLogo, pendingLogoFile]);

  const handleLogoConfirm = (file: File) => {
    setPendingLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setRemoveLogo(false);
  };

  const handleRemoveLogo = () => {
    setPendingLogoFile(null);
    setLogoPreview(null);
    setRemoveLogo(true);
  };

  const handleSaveLogo = async () => {
    if (!storeId || !singleStore) return;
    setSavingLogo(true);

    const prevLogo = activeStore?.logo_url ?? singleStore.logo_url ?? null;
    updateActiveStore({ logo_url: logoPreview || undefined });

    const { error, data } = await updateLogo({
      storeId,
      file: pendingLogoFile,
      remove: removeLogo,
    });

    setSavingLogo(false);

    if (error) {
      updateActiveStore({ logo_url: prevLogo || undefined });
      toast.error(error.message || "No se pudo actualizar el logo");
      return;
    }

    const finalUrl = data?.logoUrl ?? logoPreview ?? null;
    updateActiveStore({ logo_url: finalUrl || undefined });
    setPendingLogoFile(null);
    setRemoveLogo(false);
    if (finalUrl) setLogoPreview(finalUrl);
    toast.success("Logo actualizado");
  };

  const handleSaveInfo = async () => {
    if (!storeId || !singleStore || !currentEmployee?.id) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("El nombre es requerido");
      return;
    }

    setSavingInfo(true);
    const prev = {
      name: singleStore.name,
      phone: singleStore.phone,
      address: singleStore.address,
    };

    updateActiveStore({ name: trimmedName, phone, address });

    const { error, data } = await editStore({
      storeId,
      employeeId: currentEmployee.id,
      name: trimmedName,
      address: address.trim(),
      phone: phone.trim(),
      logoUrl: singleStore.logo_url,
      currencyCode: singleStore.currency_code ?? null,
    });

    setSavingInfo(false);

    if (error) {
      updateActiveStore({
        name: prev.name,
        phone: prev.phone,
        address: prev.address,
      });
      toast.error(error.message || "No se pudieron guardar los cambios");
      return;
    }

    const updatedStore = (Array.isArray(data) ? data[0] : data) ?? null;
    if (updatedStore) {
      updateActiveStore({
        name: updatedStore.name ?? trimmedName,
        phone: updatedStore.phone ?? phone.trim(),
        address: updatedStore.address ?? address.trim(),
        logo_url: updatedStore.logo_url ?? singleStore.logo_url ?? undefined,
        is_active: updatedStore.is_active ?? singleStore.is_active,
      });
      queryClient.setQueryData(["store-by-id", storeId], (prev: any) => ({
        ...(prev ?? {}),
        ...updatedStore,
      }));
      setName(updatedStore.name ?? trimmedName);
      setPhone(updatedStore.phone ?? phone.trim());
      setAddress(updatedStore.address ?? address.trim());
      setLogoPreview(updatedStore.logo_url ?? null);
    }

    toast.success("Datos de la tienda actualizados");
  };

  if (!storeId) {
    return (
      <div className="mx-auto w-full p-4 sm:p-6">
        <Text variant="muted">Selecciona una tienda para continuar.</Text>
      </div>
    );
  }

  if (isLoading || !singleStore) {
    return (
      <div className="mx-auto w-full p-4 sm:p-6">
        <Text variant="muted">Cargando...</Text>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full p-4 sm:p-6">
      <div className="mb-6">
        <PageTitle>Configuración de la tienda</PageTitle>
        <Text variant="muted">
          Ajusta la identidad y los datos operativos de tu tienda.
        </Text>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <TypoCardTitle>Logo de la tienda</TypoCardTitle>
            <Text variant="muted">
              Este logo se mostrará en facturas y en la interfaz de venta.
            </Text>
          </CardHeader>
          <CardContent className="space-y-4">
            <StoreLogoPicker
              previewUrl={logoPreview}
              onConfirm={handleLogoConfirm}
              onRemove={handleRemoveLogo}
              disabled={savingLogo}
            />

            <div className="flex justify-end">
              <Button
                onClick={handleSaveLogo}
                disabled={!hasLogoChanges || savingLogo}
                className="cursor-pointer"
              >
                {savingLogo ? "Guardando..." : "Guardar cambios"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <TypoCardTitle>Información de la tienda</TypoCardTitle>
            <Text variant="muted">
              Mantén actualizados los datos que verán tus clientes y empleados.
            </Text>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre"
              />
            </div>
            <div className="space-y-2">
              <Label>Teléfono</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Teléfono"
              />
            </div>
            <div className="space-y-2">
              <Label>Dirección</Label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Dirección"
              />
            </div>
            <div className="flex justify-end">
              <Button
                onClick={handleSaveInfo}
                disabled={!hasInfoChanges || savingInfo}
                className="cursor-pointer"
              >
                {savingInfo ? "Guardando..." : "Guardar cambios"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
