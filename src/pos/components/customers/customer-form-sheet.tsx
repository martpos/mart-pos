"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
} from "@/pos/hooks/use-customers";
import { mapCustomerRpcError } from "@/pos/lib/customer-errors";
import { Customer } from "@/pos/types/customer";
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
  const [documentId, setDocumentId] = useState(customer?.document_id ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  const [notes, setNotes] = useState(customer?.notes ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const createCustomerMutation = useCreateCustomerMutation(
    storeId,
    actorEmployeeId,
  );
  const updateCustomerMutation = useUpdateCustomerMutation(
    storeId,
    actorEmployeeId,
  );

  const resetState = (base: Customer | null) => {
    setFullName(base?.full_name ?? "");
    setPhone(base?.phone ?? "");
    setEmail(base?.email ?? "");
    setDocumentId(base?.document_id ?? "");
    setAddress(base?.address ?? "");
    setNotes(base?.notes ?? "");
  };

  useEffect(() => {
    if (!open) return;
    // Always rehydrate form from current mode when opening.
    // Create mode => empty fields, Edit mode => latest customer values.
    const base = customer ?? null;
    setFullName(base?.full_name ?? "");
    setPhone(base?.phone ?? "");
    setEmail(base?.email ?? "");
    setDocumentId(base?.document_id ?? "");
    setAddress(base?.address ?? "");
    setNotes(base?.notes ?? "");
  }, [open, customer]);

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

    setIsSaving(true);

    const payload = {
      fullName: nameValue,
      phone: phoneValue,
      email: email.trim() || null,
      documentId: documentId.trim() || null,
      address: address.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      if (isEdit) {
        await updateCustomerMutation.mutateAsync({
            customerId: customer.id,
            ...payload,
          });
      } else {
        await createCustomerMutation.mutateAsync(payload);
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
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Editar cliente" : "Crear cliente"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Actualiza la información del cliente para próximas ventas."
              : "Registra un cliente para asociarlo a ventas del POS."}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Nombre completo</div>
            <Input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Juan Pérez"
            />
          </div>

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

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Documento</div>
            <Input
              value={documentId}
              onChange={(event) => setDocumentId(event.target.value)}
              placeholder="CC / NIT"
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Dirección</div>
            <Input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Dirección"
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Notas</div>
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Notas internas"
              rows={4}
            />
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
