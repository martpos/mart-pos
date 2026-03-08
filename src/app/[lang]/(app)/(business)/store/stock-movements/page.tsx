"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import PaginationTable from "@/components/pos/pagination-table";
import { useStore } from "@/hooks/pos/use-stores";
import {
  useStockFilters,
  useStockMovements,
} from "@/hooks/pos/use-stock-movements";
import {
  IconPackage,
  IconTrendingUp,
  IconTrendingDown,
  IconAdjustments,
  IconSearchOff,
  IconFilterOff,
  IconHistoryOff,
  IconPlus,
} from "@tabler/icons-react";

export default function InventoryAdjustmentsPage() {
  const [page, setPage] = useState(1);
  const [mounted, setMounted] = useState(false);

  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { type, search, setFilter } = useStockFilters();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [type, search]);

  const { data, isLoading, isError, isFetching, isPlaceholderData } =
    useStockMovements({
      storeId: activeStoreId || "",
      type: type,
      page: page,
      limit: 20,
    });

  if (!mounted || isLoading || !activeStoreId) {
    return (
      <div className="p-4 flex h-full flex-col w-full gap-4">
        <GenericListSkeleton rows={10} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-destructive">
        <IconHistoryOff className="size-12 mb-2 opacity-20" />
        <p>Error al cargar el historial de stock.</p>
      </div>
    );
  }

  const movements = data || [];
  const totalCount = movements[0]?.total_count || 0;
  const totalPages = Math.ceil(totalCount / 20) || 1;

  // 3. El Empty solo se muestra cuando el servidor confirma que NO hay datos (isFetching false)
  const showEmpty = movements.length === 0 && !isFetching && !isPlaceholderData;

  if (showEmpty) {
    const isSearching = search && search.trim() !== "";
    const isFiltered = type !== "all";

    return (
      <div className="p-4 flex h-full flex-col w-full gap-4">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              {isSearching ? (
                <IconSearchOff className="size-12 text-muted-foreground/50" />
              ) : isFiltered ? (
                <IconFilterOff className="size-12 text-muted-foreground/50" />
              ) : (
                <IconHistoryOff className="size-12 text-muted-foreground/50" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {isSearching
                ? "Sin coincidencias"
                : isFiltered
                  ? `Sin movimientos tipo "${type}"`
                  : "No hay actividad"}
            </EmptyTitle>
            <EmptyDescription>
              {isSearching
                ? `No encontramos movimientos que coincidan con "${search}".`
                : isFiltered
                  ? `No se registraron movimientos de tipo ${type} en este periodo.`
                  : "Esta tienda aún no tiene registros de entradas o salidas de inventario."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {isSearching || isFiltered ? (
              <Button
                variant="outline"
                onClick={() => {
                  setFilter("type", "all");
                  setFilter("search", "");
                }}
              >
                Limpiar filtros
              </Button>
            ) : (
              <Button variant="outline" className="gap-2">
                <IconPlus className="size-4" /> Registrar primer ajuste
              </Button>
            )}
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "p-4 flex h-full flex-col w-full gap-4 transition-opacity duration-200",
        isFetching ? "opacity-60 pointer-events-none" : "opacity-100",
      )}
    >
      <GenericExpandableList
        items={movements}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => `Movimiento de Inventario`,
          subtitle: (item) => `Producto ID: ${item.product_id.slice(0, 8)}...`,
          mobileSubtitle: (item) => item.reason,
          showImageContainer: false,
          fallbackIcon: (
            <IconPackage className="size-5 text-muted-foreground" />
          ),
        }}
        columns={[
          {
            label: "Cantidad",
            render: (item) => (
              <div
                className={cn(
                  ["in", "addition"].includes(item.type)
                    ? "text-green-600"
                    : "text-red-600",
                )}
              >
                {["in", "addition"].includes(item.type) ? "+" : "-"}
                {item.quantity}
              </div>
            ),
          },
          {
            label: "Tipo",
            render: (item) => (
              <span className="text-sm text-muted-foreground capitalize">
                {item.type}
              </span>
            ),
          },
          {
            label: "Fecha",
            render: (item) => new Date(item.created_at).toLocaleDateString(),
          },
        ]}
        detailGroups={[
          {
            items: [
              {
                label: "Motivo del Ajuste",
                render: (item) => item.reason || "Sin motivo",
              },
              {
                label: "Referencia",
                render: (item) =>
                  item.ref_table
                    ? `${item.ref_table} (${item.ref_id?.slice(0, 8)})`
                    : "N/A",
              },
            ],
          },
          {
            items: [
              {
                label: "Registrado por",
                render: (item) => item.created_by.slice(0, 8),
              },
              {
                label: "Fecha y Hora",
                render: (item) => new Date(item.created_at).toLocaleString(),
              },
            ],
          },
        ]}
        statusBadge={(item) => {
          const isPositive = ["in", "addition"].includes(item.type);
          const isAdjustment = item.type === "adjust";

          return (
            <Badge
              variant={
                isPositive
                  ? "default"
                  : isAdjustment
                    ? "outline"
                    : "destructive"
              }
              className="capitalize"
            >
              {isPositive ? (
                <IconTrendingUp className="size-3 mr-1" />
              ) : isAdjustment ? (
                <IconAdjustments className="size-3 mr-1" />
              ) : (
                <IconTrendingDown className="size-3 mr-1" />
              )}
              {item.type}
            </Badge>
          );
        }}
      />

      <div className="mt-auto py-4">
        <PaginationTable
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          isLoading={isFetching}
        />
      </div>
    </div>
  );
}
