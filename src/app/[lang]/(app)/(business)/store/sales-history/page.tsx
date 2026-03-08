"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { updateSaleStatusSecureAction } from "@/actions/sales";
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import PaginationTable from "@/components/pos/pagination-table";
import {
  useSalesFilters,
  useSalesHistory,
} from "@/hooks/pos/use-sales-history";
import { useStore } from "@/hooks/pos/use-stores";
import {
  IconCash,
  IconCreditCard,
  IconRotateClockwise,
  IconUserCircle,
  IconX,
} from "@tabler/icons-react";
import { useState } from "react";
import { toast } from "sonner";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const activeStore = useStore((state) => state.activeStore);
  const { currentEmployee } = usePOSSession();
  const salesPermissions = getRolePermissionPolicy(currentEmployee?.role).sales;
  const { status, employee_id, sale_id } = useSalesFilters();

  const { data, isLoading, isFetching, refetch } = useSalesHistory({
    storeId: activeStore?.id || "",
    status,
    employee_id,
    sale_id,
    page,
    limit: 20,
  });

  const handleUpdateStatus = async (
    saleId: string,
    cash_register_id: string,
    newStatus: "returned" | "canceled",
  ) => {
    if (newStatus === "returned" && !salesPermissions.refund) {
      toast.error("No tienes permisos para reembolsar ventas");
      return;
    }
    if (newStatus === "canceled" && !salesPermissions.cancel) {
      toast.error("No tienes permisos para anular ventas");
      return;
    }

    const promise = updateSaleStatusSecureAction({
      store_id: activeStore?.id || "",
      sale_id: saleId,
      new_status: newStatus,
      cash_register_id: cash_register_id,
      pin: null,
    });

    toast.promise(promise, {
      loading: "Actualizando estado...",
      success: "Venta actualizada correctamente",
      error: (err) => `Error: ${err}`,
    });
  };

  if (isLoading && !data) return <GenericListSkeleton rows={10} />;

  if (!salesPermissions.view || !salesPermissions.viewHistory) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          Tu rol no tiene permisos para ver historial de ventas.
        </div>
      </div>
    );
  }

  const sales = data || [];
  const totalCount = sales[0]?.total_count || 0;
  const totalPages = Math.ceil(totalCount / 20) || 1;

  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      <div
        className={cn(
          "transition-opacity duration-200",
          isFetching ? "opacity-50 pointer-events-none" : "opacity-100",
        )}
      >
        <GenericExpandableList
          items={sales}
          identifier={(item) => item.sale_id}
          mainInfo={{
            title: (item) => item.employee_name || "Cajero",
            subtitle: (item) => `Venta: #${item.sale_id.slice(0, 8)}`,
            mobileSubtitle: (item) => `Total: $${item.total.toLocaleString()}`,
            showImageContainer: false,
            fallbackIcon: (
              <IconUserCircle className="size-5 text-muted-foreground" />
            ),
          }}
          actions={[
            {
              label: () => "Reembolsar Venta",
              icon: () => <IconRotateClockwise className="size-4" />,
              onClick: (item) => {
                handleUpdateStatus(
                  item.sale_id,
                  item.cash_register_id,
                  "returned",
                );
                refetch();
              },
              hidden: (item) =>
                !salesPermissions.refund || item.status !== "completed",
            },
            {
              label: () => "Anular Venta",
              icon: () => <IconX className="size-4" />,
              onClick: (item) => {
                handleUpdateStatus(
                  item.sale_id,
                  item.cash_register_id,
                  "canceled",
                );
                refetch();
              },
              variant: "destructive",
              hidden: (item) =>
                !salesPermissions.cancel || item.status !== "completed",
            },
          ]}
          columns={[
            {
              label: "Método",
              render: (item) => (
                <div className="flex items-center gap-2">
                  {item.payment_method === "cash" ? (
                    <IconCash className="size-4 text-green-600" />
                  ) : (
                    <IconCreditCard className="size-4 text-blue-600" />
                  )}
                  <span className="capitalize">{item.payment_method}</span>
                </div>
              ),
            },
            {
              label: "Fecha",
              render: (item) =>
                new Date(item.created_at).toLocaleString([], {
                  dateStyle: "short",
                  timeStyle: "short",
                }),
            },
            {
              label: "Total",
              render: (item) => (
                <span className="font-bold text-primary">
                  ${item.total.toLocaleString()}
                </span>
              ),
            },
          ]}
          detailGroups={[
            {
              items: [
                {
                  label: "Subtotal",
                  render: (item) => `$${item.subtotal.toLocaleString()}`,
                },
                {
                  label: "Impuestos",
                  render: (item) => `$${item.tax.toLocaleString()}`,
                },
                {
                  label: "Descuento",
                  render: (item) => (
                    <span className={item.discount > 0 ? "text-red-500" : ""}>
                      -${item.discount.toLocaleString()}
                    </span>
                  ),
                },
              ],
            },
            {
              items: [
                { label: "Caja", render: (item) => item.cash_register_name },
                { label: "ID Transacción", render: (item) => item.sale_id },
                {
                  label: "Estado",
                  render: (item) => item.status.toUpperCase(),
                },
              ],
            },
          ]}
          statusBadge={(item) => {
            const statusMap: Record<string, { label: string; variant: any }> = {
              completed: { label: "Completado", variant: "outline" },
              returned: { label: "Devuelto", variant: "default" },
              canceled: { label: "Anulado", variant: "destructive" },
            };
            const config = statusMap[item.status] || {
              label: item.status,
              variant: "default",
            };
            return <Badge variant={config.variant}>{config.label}</Badge>;
          }}
        />
      </div>

      {totalPages > 1 && (
        <div className="mt-auto py-4">
          <PaginationTable
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            isLoading={isFetching}
          />
        </div>
      )}
    </div>
  );
}
