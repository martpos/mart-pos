"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StoreLogoPicker } from "@/components/store-logo-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/hooks/pos/use-stores";
import { useStoreById } from "@/hooks/pos/use-store-by-id";
import { useStoreSettingsActions } from "@/hooks/pos/use-store-settings-actions";
import { getStoreFiscalProfileAction } from "@/actions/store/set-store-fiscal-data";
import {
  getFeMunicipalitiesAction,
  getFiscalSetupStatusAction,
  getStoreNumberingRangesAction,
} from "@/actions/fiscal";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CardTitle as TypoCardTitle, PageTitle, Text } from "@/components/typography";
import { toast } from "sonner";

type ContributorType = "person" | "company";
type VatResponsibility = "iva_responsible" | "iva_not_responsible";

function sanitizeNit(value: string) {
  return value.replace(/\D/g, "");
}

function calculateNitDv(nitValue: string) {
  const nit = sanitizeNit(nitValue);
  if (!nit) return "";
  const weights = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
  const reversedDigits = nit.split("").reverse();
  const total = reversedDigits.reduce((sum, digit, index) => {
    const weight = weights[index] ?? 0;
    return sum + Number(digit) * weight;
  }, 0);
  const mod = total % 11;
  const dv = mod > 1 ? 11 - mod : mod;
  return String(dv);
}

function deriveContributorType(
  organizationTypeId?: number | null,
): ContributorType {
  return organizationTypeId === 1 ? "company" : "person";
}

export default function Page() {
  const activeStore = useStore((state) => state.activeStore);
  const updateActiveStore = useStore((state) => state.updateActiveStore);
  const { currentEmployee } = usePOSSession();
  const queryClient = useQueryClient();
  const storeId = activeStore?.id;
  const { data: singleStore, isLoading } = useStoreById(storeId);
  const { editStore, updateLogo, saveFiscalData } = useStoreSettingsActions();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [savingLogo, setSavingLogo] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingFiscal, setSavingFiscal] = useState(false);
  const [legalName, setLegalName] = useState("");
  const [tradeName, setTradeName] = useState("");
  const [environment, setEnvironment] = useState<"sandbox" | "production">(
    "sandbox",
  );
  const [nit, setNit] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [billingPhone, setBillingPhone] = useState("");
  const [fiscalAddress, setFiscalAddress] = useState("");
  const [dv, setDv] = useState("");
  const [municipalityId, setMunicipalityId] = useState("");
  const [municipalityQuery, setMunicipalityQuery] = useState("");
  const [contributorType, setContributorType] =
    useState<ContributorType>("person");
  const [vatResponsibility, setVatResponsibility] =
    useState<VatResponsibility>("iva_not_responsible");
  const isNit = true;

  const fiscalProfileQuery = useQuery({
    queryKey: ["store-fiscal-profile", storeId],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getStoreFiscalProfileAction(storeId);
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 10_000,
  });
  const municipalitiesQuery = useQuery({
    queryKey: ["fe-municipalities-store", municipalityQuery],
    queryFn: () => getFeMunicipalitiesAction({ query: municipalityQuery }),
    enabled: municipalityQuery.trim().length >= 2,
    staleTime: 60_000,
  });
  const invoiceRangesQuery = useQuery({
    queryKey: ["store-numbering-ranges", storeId, environment, "21"],
    queryFn: async () => {
      if (!storeId) return [];
      const { data } = await getStoreNumberingRangesAction({
        storeId,
        environment,
        documentTypeCode: "21",
        isActive: true,
        limit: 5,
        offset: 0,
      });
      return data;
    },
    enabled: !!storeId,
    staleTime: 15_000,
  });
  const fiscalSetupQuery = useQuery({
    queryKey: ["fiscal-setup-status", storeId, environment],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getFiscalSetupStatusAction({
        storeId,
        environment,
      });
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 15_000,
  });

  useEffect(() => {
    if (!singleStore) return;
    setName(singleStore.name || "");
    setPhone(singleStore.phone || "");
    setAddress(singleStore.address || "");
    setLogoPreview(singleStore.logo_url || null);
    setRemoveLogo(false);
  }, [singleStore]);

  useEffect(() => {
    const profile = fiscalProfileQuery.data;
    if (!profile || profile.exists === false) return;
    setEnvironment(
      profile.environment === "production" ? "production" : "sandbox",
    );
    setLegalName(profile.legal_name || "");
    setTradeName(profile.commercial_name || "");
    setNit(profile.nit || "");
    setBillingEmail(profile.email || "");
    setBillingPhone(profile.phone || "");
    setFiscalAddress(profile.address || "");
    setDv(profile.dv || "");
    setMunicipalityId(profile.municipality_id?.toString() || "");
    setMunicipalityQuery("");
    setContributorType(deriveContributorType(profile.organization_type_id));
    setVatResponsibility(
      Number(profile.tribute_id ?? 21) === 1
        ? "iva_responsible"
        : "iva_not_responsible",
    );
  }, [fiscalProfileQuery.data]);

  useEffect(() => {
    if (!nit.trim()) {
      setDv("");
      return;
    }
    setDv(calculateNitDv(nit));
  }, [nit]);

  useEffect(() => {
    setVatResponsibility(
      contributorType === "company"
        ? "iva_responsible"
        : "iva_not_responsible",
    );
  }, [contributorType]);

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

  const hasFiscalChanges = useMemo(() => {
    const source = fiscalProfileQuery.data;
    if (!source) return false;
    const sourceContributorType = deriveContributorType(
      source.organization_type_id,
    );
    const sourceVatResponsibility =
      Number(source.tribute_id ?? 21) === 1
        ? "iva_responsible"
        : "iva_not_responsible";

    if (source.exists === false) {
      return (
        legalName.trim().length > 0 ||
        nit.trim().length > 0 ||
        billingEmail.trim().length > 0 ||
        municipalityId.trim().length > 0 ||
        fiscalAddress.trim().length > 0
      );
    }
    return (
      environment !== (source.environment === "production" ? "production" : "sandbox") ||
      legalName.trim() !== (source.legal_name || "") ||
      tradeName.trim() !== (source.commercial_name || "") ||
      nit.trim() !== (source.nit || "") ||
      billingEmail.trim() !== (source.email || "") ||
      billingPhone.trim() !== (source.phone || "") ||
      fiscalAddress.trim() !== (source.address || "") ||
      dv.trim() !== (source.dv || "") ||
      municipalityId.trim() !== (source.municipality_id?.toString() || "") ||
      contributorType !== sourceContributorType ||
      vatResponsibility !== sourceVatResponsibility
    );
  }, [
    fiscalProfileQuery.data,
    environment,
    legalName,
    tradeName,
    nit,
    billingEmail,
    billingPhone,
    fiscalAddress,
    dv,
    municipalityId,
    contributorType,
    vatResponsibility,
  ]);

  const isFiscalProfileComplete = Boolean(
    legalName.trim() &&
      nit.trim() &&
      dv.trim() &&
      billingEmail.trim() &&
      municipalityId.trim() &&
      fiscalAddress.trim(),
  );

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

  const handleSaveFiscal = async () => {
    if (!storeId || !singleStore) return;
    const mappedFiscalValues =
      contributorType === "company"
        ? {
            organizationTypeId: 1,
            tributeId: 1,
            fiscalResponsibilities: ["O-13"],
          }
        : {
            organizationTypeId: 2,
            tributeId: 21,
            fiscalResponsibilities: ["R-99-PN"],
          };
    const isCreateMode = fiscalProfileQuery.data?.exists === false;
    const computedDv = calculateNitDv(nit);

    if (
      isCreateMode &&
      (!legalName.trim() ||
        !nit.trim() ||
        !computedDv.trim() ||
        !billingEmail.trim() ||
        !fiscalAddress.trim() ||
        !municipalityId.trim())
    ) {
      toast.error(
        "Completa razón social, NIT, DV, email fiscal, dirección y municipio.",
      );
      return;
    }

    setSavingFiscal(true);

    const { error, data } = await saveFiscalData({
      storeId,
      environment,
      legalName: legalName.trim() || null,
      tradeName: tradeName.trim() || null,
      nit: nit.trim() || null,
      billingEmail: billingEmail.trim() || null,
      billingPhone: billingPhone.trim() || null,
      address: fiscalAddress.trim() || null,
      identificationDocumentId: 6,
      dv: computedDv || null,
      municipalityId: municipalityId.trim() ? Number(municipalityId) : null,
      organizationTypeId: mappedFiscalValues.organizationTypeId,
      tributeId: mappedFiscalValues.tributeId,
      fiscalResponsibilities: mappedFiscalValues.fiscalResponsibilities,
    });

    setSavingFiscal(false);

    if (error) {
      toast.error(error.message || "No se pudo guardar el perfil fiscal");
      return;
    }

    queryClient.invalidateQueries({ queryKey: ["store-fiscal-profile", storeId] });
    const updatedStore = (Array.isArray(data) ? data[0] : data) ?? null;
    if (updatedStore?.address) setFiscalAddress(updatedStore.address);

    toast.success("Perfil fiscal actualizado");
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

        <Card>
          <CardHeader>
            <TypoCardTitle>Perfil fiscal</TypoCardTitle>
            <Text variant="muted">
              Datos usados para factura electrónica DIAN.
            </Text>
          </CardHeader>
          <CardContent className="space-y-4">
            {invoiceRangesQuery.isFetched &&
              (invoiceRangesQuery.data?.length ?? 0) === 0 && (
                <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  No hay rango de numeracion activo para factura electronica
                  (documento 21) en ambiente {environment}. Debes sincronizar o
                  crear el rango en `store_numbering_ranges`.
                </div>
              )}
            {fiscalSetupQuery.data && (
              <div
                className={`rounded-md border px-3 py-2 text-sm ${
                  fiscalSetupQuery.data.is_ready
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-amber-300 bg-amber-50 text-amber-800"
                }`}
              >
                Setup fiscal ({environment}):{" "}
                {fiscalSetupQuery.data.is_ready ? "Listo" : "Incompleto"}.
                {!fiscalSetupQuery.data.is_ready && (
                  <span>
                    {" "}
                    Faltantes:
                    {!fiscalSetupQuery.data.has_profile ? " perfil fiscal" : ""}
                    {!fiscalSetupQuery.data.has_invoice_range
                      ? " rango factura (21)"
                      : ""}
                    {!fiscalSetupQuery.data.has_credit_note_range
                      ? " rango nota crédito (22)"
                      : ""}
                    .
                  </span>
                )}
              </div>
            )}
            <div
              className={`rounded-md border px-3 py-2 text-sm ${
                isFiscalProfileComplete
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-amber-300 bg-amber-50 text-amber-800"
              }`}
            >
              Estado fiscal:{" "}
              {isFiscalProfileComplete
                ? "Configuración lista para facturación electrónica"
                : "Faltan datos fiscales"}
            </div>

            <div className="rounded-md border p-3 space-y-3">
              <Text variant="caption">Ambiente fiscal</Text>
              <Select
                value={environment}
                onValueChange={(value) =>
                  setEnvironment(
                    value === "production" ? "production" : "sandbox",
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Ambiente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                  <SelectItem value="production">Producción</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border p-3 space-y-3">
              <Text variant="caption">Datos del negocio</Text>
              <div className="space-y-2">
                <Label>Razón social</Label>
                <Input
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="Razón social"
                />
              </div>
              <div className="space-y-2">
                <Label>Nombre comercial</Label>
                <Input
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  placeholder="Nombre comercial"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>NIT</Label>
                  <Input
                    value={nit}
                    onChange={(e) => setNit(sanitizeNit(e.target.value))}
                    placeholder="900123456"
                  />
                </div>
                {isNit && (
                  <div className="space-y-2">
                    <Label>Dígito de verificación (DV)</Label>
                    <Input value={dv} readOnly placeholder="Se calcula automáticamente" />
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-md border p-3 space-y-3">
              <Text variant="caption">Contacto fiscal</Text>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Email fiscal</Label>
                  <Input
                    value={billingEmail}
                    onChange={(e) => setBillingEmail(e.target.value)}
                    placeholder="facturacion@empresa.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Teléfono fiscal</Label>
                  <Input
                    value={billingPhone}
                    onChange={(e) => setBillingPhone(e.target.value)}
                    placeholder="3001234567"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Dirección fiscal</Label>
                <Input
                  value={fiscalAddress}
                  onChange={(e) => setFiscalAddress(e.target.value)}
                  placeholder="Calle 123 #45-67, Bogotá"
                />
              </div>
              <div className="space-y-2">
                <Label>Municipio</Label>
                <div className="rounded-md border px-3 py-2 text-sm">
                  {municipalityId
                    ? `Seleccionado: ${municipalityQuery || `ID ${municipalityId}`}`
                    : "Sin municipio seleccionado"}
                </div>
                <Input
                  value={municipalityQuery}
                  onChange={(e) => setMunicipalityQuery(e.target.value)}
                  placeholder="Buscar municipio"
                />
                {municipalitiesQuery.data && municipalitiesQuery.data.length > 0 && (
                  <div className="max-h-28 overflow-auto rounded-md border">
                    {municipalitiesQuery.data.slice(0, 8).map((municipality) => (
                      <button
                        key={municipality.id}
                        type="button"
                        className="w-full px-2 py-1.5 text-left text-xs hover:bg-muted"
                        onClick={() => {
                          setMunicipalityId(String(municipality.id));
                          setMunicipalityQuery(
                            `${municipality.name}${
                              municipality.department
                                ? ` - ${municipality.department}`
                                : ""
                            }`,
                          );
                        }}
                      >
                        {municipality.name}
                        {municipality.department
                          ? ` - ${municipality.department}`
                          : ""}{" "}
                        ({municipality.id})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-md border p-3 space-y-3">
              <Text variant="caption">Tipo de contribuyente</Text>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Tipo de contribuyente</Label>
                  <Select
                    value={contributorType}
                    onValueChange={(value) =>
                      setContributorType(
                        value === "company" ? "company" : "person",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="person">Persona natural</SelectItem>
                      <SelectItem value="company">Empresa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Responsabilidad IVA</Label>
                  <Select
                    value={vatResponsibility}
                    onValueChange={(value) =>
                      setVatResponsibility(
                        value === "iva_responsible"
                          ? "iva_responsible"
                          : "iva_not_responsible",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona responsabilidad" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="iva_responsible">
                        Responsable de IVA
                      </SelectItem>
                      <SelectItem value="iva_not_responsible">
                        No responsable de IVA
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSaveFiscal}
                disabled={!hasFiscalChanges || savingFiscal}
                className="cursor-pointer"
              >
                {savingFiscal ? "Guardando..." : "Guardar perfil fiscal"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
