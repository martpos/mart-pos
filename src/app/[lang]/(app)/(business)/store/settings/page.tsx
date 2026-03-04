"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StoreLogoPicker } from "@/components/store-logo-picker";
import { useStore } from "@/pos/hooks/use-stores";
import { useStoreById } from "@/pos/hooks/use-store-by-id";
import { useStoreSettingsActions } from "@/pos/hooks/use-store-settings-actions";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { toast } from "sonner";

export default function Page() {
  const activeStore = useStore((state) => state.activeStore);
  const updateActiveStore = useStore((state) => state.updateActiveStore);
  const { currentEmployee } = usePOSSession();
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

    const { error } = await editStore({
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

    toast.success("Datos de la tienda actualizados");
  };

  if (!storeId) {
    return (
      <div className="p-6">
        <div className="text-sm text-muted-foreground">
          Selecciona una tienda para continuar.
        </div>
      </div>
    );
  }

  if (isLoading || !singleStore) {
    return (
      <div className="p-6">
        <div className="text-sm text-muted-foreground">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Configuración de la tienda</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ajusta la identidad y los datos operativos de tu tienda.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logo de la tienda</CardTitle>
          <p className="text-sm text-muted-foreground">
            Este logo se mostrará en facturas y en la interfaz de venta.
          </p>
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
            >
              {savingLogo ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Información de la tienda</CardTitle>
          <p className="text-sm text-muted-foreground">
            Mantén actualizados los datos que verán tus clientes y empleados.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Nombre</div>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Teléfono</div>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Dirección</div>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="flex justify-end">
            <Button
              onClick={handleSaveInfo}
              disabled={!hasInfoChanges || savingInfo}
            >
              {savingInfo ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
