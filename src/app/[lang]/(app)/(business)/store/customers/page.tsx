"use client";

import { Button } from "@/components/ui/button";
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
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import { CustomerFormSheet } from "@/components/pos/customers/customer-form-sheet";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useCustomerSearchStore } from "@/hooks/pos/use-customer-search-store";
import {
  useCustomers,
  useSetCustomerStatusMutation,
} from "@/hooks/pos/use-customers";
import { mapCustomerRpcError } from "@/lib/pos/customer-errors";
import { maskDocumentId, maskEmail, maskPhone } from "@/lib/pos/customer-mask";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { Customer } from "@/types/customer";
import { useStore } from "@/hooks/pos/use-stores";
import {
  IconEdit,
  IconPower,
  IconUserCircle,
  IconUserDown,
} from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const storeId = useStore((state) => state.activeStore?.id);
  const { currentEmployee } = usePOSSession();
  const actorEmployeeId = currentEmployee?.id;
  const search = useCustomerSearchStore((state) => state.search);

  const { data: customers, isLoading } = useCustomers({
    storeId,
    actorEmployeeId,
    search,
    isActive: null,
    limit: 100,
    offset: 0,
  });

  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [pendingDeactivateCustomer, setPendingDeactivateCustomer] =
    useState<Customer | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const statusMutation = useSetCustomerStatusMutation(storeId, actorEmployeeId);

  const actorRole = String(currentEmployee?.role ?? "").toLowerCase();
  const permissions = getRolePermissionPolicy(actorRole).customers;
  const canViewFullPII = permissions.viewFullPII;
  const canCreateCustomer = permissions.create;
  const canUpdateCustomer = permissions.update;
  const canChangeStatus = permissions.deactivate;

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
    if (!nextStatus) {
      setPendingDeactivateCustomer(customer);
      return;
    }

    setIsSaving(true);

    try {
      await statusMutation.mutateAsync({
        customerId: customer.id,
        isActive: nextStatus,
      });
    } catch (error) {
      setIsSaving(false);
      toast.error(mapCustomerRpcError(error));
      return;
    }

    setIsSaving(false);
    toast.success(nextStatus ? "Cliente activado" : "Cliente desactivado");
    refreshCustomers();
  };

  const handleConfirmDeactivate = async () => {
    if (!pendingDeactivateCustomer) return;
    setIsSaving(true);

    try {
      await statusMutation.mutateAsync({
        customerId: pendingDeactivateCustomer.id,
        isActive: false,
      });
      toast.success("Cliente desactivado");
      setPendingDeactivateCustomer(null);
      refreshCustomers();
    } catch (error) {
      toast.error(mapCustomerRpcError(error));
    } finally {
      setIsSaving(false);
    }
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

  if (!permissions.view) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          Tu rol no tiene permisos para ver clientes.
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
      {list.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <IconUserCircle className="size-12 text-muted-foreground/50" />
            </EmptyMedia>
            <EmptyTitle>No hay clientes registrados</EmptyTitle>
            <EmptyDescription>
              Crea el primer cliente para asociarlo a ventas y facturación.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <GenericExpandableList<Customer>
          items={list}
          identifier={(item) => item.id}
          mainInfo={{
            title: (item) => item.full_name,
            subtitle: (item) =>
              canViewFullPII ? item.phone : maskPhone(item.phone),
            mobileSubtitle: (item) =>
              canViewFullPII
                ? item.email || "Sin email"
                : maskEmail(item.email),
            showImageContainer: false,
            fallbackIcon: (
              <IconUserCircle className="size-4 text-muted-foreground" />
            ),
          }}
          columns={[
            {
              label: "Teléfono",
              render: (item) =>
                canViewFullPII ? item.phone : maskPhone(item.phone),
            },
              {
                label: "Email",
                render: (item) =>
                  canViewFullPII
                    ? item.email || "Ninguno"
                    : maskEmail(item.email),
              },
              {
                label: "Fiscal",
              render: (item) =>
                item.is_fiscal_complete ? "Completo" : "Pendiente",
            },
          ]}
          statusBadge={(item) => (
            <div className="flex items-center gap-1">
              <Badge variant={item.is_active ? "default" : "secondary"}>
                {item.is_active ? "Activo" : "Inactivo"}
              </Badge>
              <Badge
                variant={item.is_fiscal_complete ? "default" : "outline"}
                className={
                  item.is_fiscal_complete
                    ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                    : ""
                }
              >
                {item.is_fiscal_complete ? "Fiscal OK" : "Fiscal pendiente"}
              </Badge>
            </div>
          )}
          actions={[
            {
              label: () => "Editar",
              icon: () => <IconEdit className="size-4" />,
              onClick: (item) => setEditCustomer(item),
              hidden: () => !canUpdateCustomer,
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
                  render: (item) =>
                    canViewFullPII
                      ? item.document_number || "Ninguno"
                      : maskDocumentId(item.document_number),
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
                  label: "Razón social",
                  render: (item) => item.legal_name || item.full_name,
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

      {!canCreateCustomer && (
        <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
          Tu rol no tiene permisos para crear clientes.
        </div>
      )}

      {isSaving && (
        <div className="fixed bottom-4 right-4">
          <Button size="sm" disabled>
            Guardando cambios...
          </Button>
        </div>
      )}

      <AlertDialog
        open={!!pendingDeactivateCustomer}
        onOpenChange={(open) => !open && setPendingDeactivateCustomer(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Desactivar cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDeactivateCustomer
                ? `Se desactivará a ${pendingDeactivateCustomer.full_name}. No podrá seleccionarse para ventas hasta reactivarlo.`
                : "Confirma esta acción."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeactivate}
              disabled={isSaving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSaving ? "Desactivando..." : "Desactivar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
