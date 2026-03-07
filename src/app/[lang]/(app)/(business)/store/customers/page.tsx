"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import GenericExpandableList from "@/pos/components/expandable-list";
import { GenericListSkeleton } from "@/pos/components/expandable-list-skeleton";
import { CustomerFormSheet } from "@/pos/components/customers/customer-form-sheet";
import { setCustomerStatusAction } from "@/pos/actions/customers";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { useCustomers } from "@/pos/hooks/use-customers";
import { mapCustomerRpcError } from "@/pos/lib/customer-errors";
import { Customer } from "@/pos/types/customer";
import { useStore } from "@/pos/hooks/use-stores";
import {
  IconEdit,
  IconPower,
  IconUserCircle,
  IconUserDown,
} from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function CustomersPage() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const storeId = useStore((state) => state.activeStore?.id);
  const { currentEmployee } = usePOSSession();
  const actorEmployeeId = currentEmployee?.id;
  const search = searchParams.get("q") ?? "";

  const { data: customers, isLoading } = useCustomers({
    storeId,
    actorEmployeeId,
    search,
    isActive: null,
    limit: 100,
    offset: 0,
  });

  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const actorRole = String(currentEmployee?.role ?? "").toLowerCase();
  const canChangeStatus = actorRole === "owner" || actorRole === "admin";

  const refreshCustomers = () => {
    if (!storeId) return;
    queryClient.invalidateQueries({ queryKey: ["store-customers", storeId] });
  };

  const handleToggleStatus = async (customer: Customer) => {
    if (!actorEmployeeId) {
      toast.error("No se pudo identificar al actor POS");
      return;
    }

    if (!canChangeStatus) {
      toast.error("No tienes permisos para activar o desactivar clientes");
      return;
    }

    const nextStatus = !customer.is_active;
    const confirmed = window.confirm(
      nextStatus
        ? `¿Activar a ${customer.full_name}?`
        : `¿Desactivar a ${customer.full_name}?`,
    );

    if (!confirmed) return;

    setIsSaving(true);

    const { error } = await setCustomerStatusAction(
      customer.id,
      nextStatus,
      actorEmployeeId,
    );

    setIsSaving(false);

    if (error) {
      toast.error(mapCustomerRpcError(error));
      return;
    }

    toast.success(nextStatus ? "Cliente activado" : "Cliente desactivado");
    refreshCustomers();
  };

  if (!storeId || !actorEmployeeId) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          Selecciona una tienda y sesión POS activa para gestionar clientes.
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <GenericListSkeleton rows={6} />
      </div>
    );
  }

  const list = customers ?? [];

  return (
    <div className="p-4 h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium">Clientes de la tienda</div>
          <div className="text-xs text-muted-foreground">
            Puedes registrar clientes y asociarlos a cada venta.
          </div>
        </div>
        <Badge variant="secondary">{list.length} clientes</Badge>
      </div>

      {list.length === 0 ? (
        <div className="rounded-md border border-dashed p-8 text-sm text-muted-foreground">
          No hay clientes registrados.
        </div>
      ) : (
        <GenericExpandableList<Customer>
          items={list}
          identifier={(item) => item.id}
          mainInfo={{
            title: (item) => item.full_name,
            subtitle: (item) => item.phone,
            mobileSubtitle: (item) => item.email || "Sin email",
            showImageContainer: false,
            fallbackIcon: <IconUserCircle className="size-4 text-muted-foreground" />,
          }}
          columns={[
            {
              label: "Teléfono",
              render: (item) => item.phone,
            },
            {
              label: "Email",
              render: (item) => item.email || "-",
            },
          ]}
          statusBadge={(item) => (
            <Badge variant={item.is_active ? "default" : "secondary"}>
              {item.is_active ? "Activo" : "Inactivo"}
            </Badge>
          )}
          actions={[
            {
              label: () => "Editar",
              icon: () => <IconEdit className="size-4" />,
              onClick: (item) => setEditCustomer(item),
            },
            {
              label: (item) => (item.is_active ? "Desactivar" : "Activar"),
              icon: (item) =>
                item.is_active ? (
                  <IconUserDown className="size-4" />
                ) : (
                  <IconPower className="size-4" />
                ),
              onClick: handleToggleStatus,
              hidden: () => !canChangeStatus,
              variant: (item) => (item.is_active ? "destructive" : "default"),
            },
          ]}
          detailGroups={[
            {
              items: [
                {
                  label: "Documento",
                  render: (item) => item.document_id || "-",
                },
                {
                  label: "Dirección",
                  render: (item) => item.address || "-",
                },
              ],
            },
            {
              items: [
                {
                  label: "Notas",
                  render: (item) => item.notes || "-",
                },
                {
                  label: "Creado",
                  render: (item) =>
                    new Date(item.created_at).toLocaleDateString(),
                },
              ],
            },
          ]}
        />
      )}

      {editCustomer && (
        <CustomerFormSheet
          open={!!editCustomer}
          onOpenChange={(open) => {
            if (!open) setEditCustomer(null);
          }}
          customer={editCustomer}
          storeId={storeId}
          actorEmployeeId={actorEmployeeId}
          onCompleted={() => {
            setEditCustomer(null);
            refreshCustomers();
          }}
        />
      )}

      {isSaving && (
        <div className="fixed bottom-4 right-4">
          <Button size="sm" disabled>
            Guardando cambios...
          </Button>
        </div>
      )}
    </div>
  );
}
