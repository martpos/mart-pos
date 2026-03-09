"use client";

import { Button } from "@/components/ui/button";
import { getCustomerByIdAction } from "@/actions/customers";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getFeMunicipalitiesAction } from "@/actions/fiscal";
import {
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
} from "@/hooks/pos/use-customers";
import {
  IDENTIFICATION_DOCUMENT_OPTIONS,
} from "@/lib/fiscal/catalogs";
import { mapCustomerRpcError } from "@/lib/pos/customer-errors";
import { Customer } from "@/types/customer";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface CustomerFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeId: string;
  actorEmployeeId: string;
  customer?: Customer | null;
  onCompleted?: () => void;
}

export function CustomerFormSheet({
  open,
  onOpenChange,
  storeId,
  actorEmployeeId,
  customer,
  onCompleted,
}: CustomerFormSheetProps) {
  const isEdit = !!customer;
  const [fullName, setFullName] = useState(customer?.full_name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [requiresElectronicInvoice, setRequiresElectronicInvoice] = useState(
    Boolean(
      customer?.document_type_code ||
        customer?.document_number ||
        customer?.municipality_id ||
        customer?.is_fiscal_complete,
    ),
  );
  const [address, setAddress] = useState(customer?.address ?? "");
  const [documentTypeCode, setDocumentTypeCode] = useState(
    customer?.document_type_code ?? "",
  );
  const [documentNumber, setDocumentNumber] = useState(
    customer?.document_number ?? "",
  );
  const [dv, setDv] = useState(customer?.dv ?? "");
  const [municipalityId, setMunicipalityId] = useState(
    customer?.municipality_id?.toString() ?? "",
  );
  const [municipalityQuery, setMunicipalityQuery] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isNit = documentTypeCode === "6";
  const isCedula = documentTypeCode === "3";
  const createCustomerMutation = useCreateCustomerMutation(
    storeId,
    actorEmployeeId,
  );
  const updateCustomerMutation = useUpdateCustomerMutation(
    storeId,
    actorEmployeeId,
  );
  const municipalitySearch = useQuery({
    queryKey: ["fe-municipalities-customer", municipalityQuery],
    queryFn: () =>
      getFeMunicipalitiesAction({
        query: municipalityQuery,
      }),
    enabled: municipalityQuery.trim().length >= 2,
    staleTime: 60_000,
  });
  const customerDetailQuery = useQuery({
    queryKey: ["customer-detail-sheet", customer?.id, actorEmployeeId],
    queryFn: async () => {
      if (!customer?.id || !actorEmployeeId) return null;
      const { data, error } = await getCustomerByIdAction(
        customer.id,
        actorEmployeeId,
      );
      if (error) throw error;
      return data;
    },
    enabled: open && isEdit && !!customer?.id && !!actorEmployeeId,
    staleTime: 15_000,
  });

  const resetState = (base: Customer | null) => {
    setFullName(base?.full_name ?? "");
    setPhone(base?.phone ?? "");
    setEmail(base?.email ?? "");
    setRequiresElectronicInvoice(
      Boolean(
        base?.document_type_code ||
          base?.document_number ||
          base?.municipality_id ||
          base?.is_fiscal_complete,
      ),
    );
    setAddress(base?.address ?? "");
    setDocumentTypeCode(base?.document_type_code ?? "");
    setDocumentNumber(base?.document_number ?? "");
    setDv(base?.dv ?? "");
    setMunicipalityId(base?.municipality_id?.toString() ?? "");
    setMunicipalityQuery("");
  };

  useEffect(() => {
    if (!open) return;
    // Always rehydrate form from current mode when opening.
    // Create mode => empty fields, Edit mode => latest customer values.
    const base = customer ?? null;
    setFullName(base?.full_name ?? "");
    setPhone(base?.phone ?? "");
    setEmail(base?.email ?? "");
    setRequiresElectronicInvoice(
      Boolean(
        base?.document_type_code ||
          base?.document_number ||
          base?.municipality_id ||
          base?.is_fiscal_complete,
      ),
    );
    setAddress(base?.address ?? "");
    setDocumentTypeCode(base?.document_type_code ?? "");
    setDocumentNumber(base?.document_number ?? "");
    setDv(base?.dv ?? "");
    setMunicipalityId(base?.municipality_id?.toString() ?? "");
    setMunicipalityQuery("");
  }, [open, customer]);

  useEffect(() => {
    if (!open || !isEdit) return;
    const detail = customerDetailQuery.data;
    if (!detail) return;
    resetState(detail);
  }, [open, isEdit, customerDetailQuery.data]);

  const clearState = () => {
    resetState(customer ?? null);
  };

  const handleSubmit = async () => {
    if (!storeId || !actorEmployeeId) return;

    const nameValue = fullName.trim();
    const phoneValue = phone.trim();

    if (!nameValue) {
      toast.error("El nombre del cliente es obligatorio");
      return;
    }

    if (!phoneValue) {
      toast.error("El teléfono del cliente es obligatorio");
      return;
    }

    const emailValue = email.trim();
    const legalNameValue = nameValue;
    const documentTypeValue = documentTypeCode.trim();
    const documentNumberValue = documentNumber.trim();
    const dvValue = dv.trim();
    const addressValue = address.trim();
    const municipalityValue = municipalityId.trim();

    if (requiresElectronicInvoice) {
      if (!documentTypeValue) {
        toast.error("Selecciona el tipo de documento para facturación");
        return;
      }
      if (!documentNumberValue) {
        toast.error("El número de documento fiscal es obligatorio");
        return;
      }
      if (!addressValue) {
        toast.error("La dirección fiscal es obligatoria");
        return;
      }
      if (!municipalityValue) {
        toast.error("Selecciona un municipio fiscal");
        return;
      }
      if (!emailValue) {
        toast.error("El email es obligatorio para factura electrónica");
        return;
      }
    }

    setIsSaving(true);

    const resolvedOrganizationTypeId = requiresElectronicInvoice
      ? isNit
        ? 1
        : 2
      : null;
    const resolvedTributeId = requiresElectronicInvoice
      ? isNit
        ? 1
        : 21
      : null;
    const resolvedFiscalResponsibilities = requiresElectronicInvoice
      ? isNit
        ? ["O-13"]
        : ["R-99-PN"]
      : null;

    const basePayload = {
      fullName: nameValue,
      phone: phoneValue,
      email: emailValue || null,
      legalName: legalNameValue,
      tradeName: null,
      billingEmail: emailValue || null,
      billingPhone: phoneValue,
      documentTypeCode: requiresElectronicInvoice ? documentTypeValue : null,
      documentNumber: requiresElectronicInvoice ? documentNumberValue : null,
      dv: requiresElectronicInvoice && isNit ? dvValue || null : null,
      address: requiresElectronicInvoice ? addressValue : null,
      municipalityId:
        requiresElectronicInvoice && municipalityValue
          ? Number(municipalityValue)
          : null,
      organizationTypeId: resolvedOrganizationTypeId,
      tributeId: resolvedTributeId,
      fiscalResponsibilities: resolvedFiscalResponsibilities,
      notes: null,
    };

    const createPayload = {
      fullName: basePayload.fullName,
      phone: basePayload.phone,
      email: basePayload.email,
      legalName: basePayload.legalName,
      tradeName: basePayload.tradeName,
      billingEmail: basePayload.billingEmail,
      billingPhone: basePayload.billingPhone,
      documentTypeCode: basePayload.documentTypeCode,
      documentNumber: basePayload.documentNumber,
      dv: basePayload.dv,
      address: basePayload.address,
      municipalityId: basePayload.municipalityId,
      organizationTypeId: basePayload.organizationTypeId,
      tributeId: basePayload.tributeId,
      fiscalResponsibilities: basePayload.fiscalResponsibilities,
      notes: basePayload.notes,
    };

    try {
      if (isEdit) {
        await updateCustomerMutation.mutateAsync({
          customerId: customer.id,
          ...createPayload,
        });
      } else {
        await createCustomerMutation.mutateAsync(createPayload);
      }

      toast.success(isEdit ? "Cliente actualizado" : "Cliente creado");
      onCompleted?.();
      onOpenChange(false);
      clearState();
    } catch (error) {
      toast.error(mapCustomerRpcError(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) clearState();
      }}
    >
      <SheetContent className="sm:max-w-lg max-h-screen overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Editar cliente" : "Crear cliente"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Actualiza la información del cliente para próximas ventas."
              : "Registra un cliente para asociarlo a ventas del POS."}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4">
          <div className="rounded-md border p-3 space-y-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">
              Datos del cliente
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Nombre completo</div>
              <Input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Juan Pérez"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Teléfono</div>
                <Input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="3001234567"
                />
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Email</div>
                <Input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="cliente@email.com"
                />
              </div>
            </div>
          </div>

          <div className="rounded-md border border-dashed p-3 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">
                  Datos fiscales
                </div>
                <div className="text-xs text-muted-foreground">
                  Activa esta sección solo si el cliente requiere factura
                  electrónica.
                </div>
              </div>
              <Switch
                checked={requiresElectronicInvoice}
                onCheckedChange={setRequiresElectronicInvoice}
              />
            </div>

            {requiresElectronicInvoice ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      Tipo documento
                    </div>
                    <Select
                      value={documentTypeCode}
                      onValueChange={(value) => {
                        setDocumentTypeCode(value);
                        if (value !== "6") setDv("");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {IDENTIFICATION_DOCUMENT_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      No. documento
                    </div>
                    <Input
                      value={documentNumber}
                      onChange={(event) => setDocumentNumber(event.target.value)}
                      placeholder={isCedula ? "1020304050" : "900123456"}
                    />
                  </div>
                </div>
                {isNit && (
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      DV (solo NIT)
                    </div>
                    <Input
                      value={dv}
                      onChange={(event) => setDv(event.target.value)}
                      placeholder="0"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Dirección</div>
                  <Input
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Calle 123 #45-67, Bogotá"
                  />
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Municipio</div>
                  <div className="rounded-md border px-3 py-2 text-sm">
                    {municipalityId
                      ? `Seleccionado: ${municipalityQuery || `ID ${municipalityId}`}`
                      : "Sin municipio seleccionado"}
                  </div>
                  <Input
                    value={municipalityQuery}
                    onChange={(event) => setMunicipalityQuery(event.target.value)}
                    placeholder="Buscar municipio"
                  />
                  {municipalitySearch.data && municipalitySearch.data.length > 0 && (
                    <div className="max-h-28 overflow-auto rounded-md border">
                      {municipalitySearch.data.slice(0, 8).map((municipality) => (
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
              </>
            ) : (
              <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                Se guardará solo la información básica del cliente para el POS.
              </div>
            )}
          </div>
        </div>

        <SheetFooter>
          <div className="flex w-full items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                clearState();
                onOpenChange(false);
              }}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={handleSubmit} disabled={isSaving}>
              {isSaving
                ? isEdit
                  ? "Guardando..."
                  : "Creando..."
                : isEdit
                  ? "Guardar"
                  : "Crear cliente"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
