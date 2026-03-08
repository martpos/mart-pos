"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import PaginationTable from "@/components/pos/pagination-table";
import { useCreateProduct } from "@/hooks/pos/use-create-product";
import { Product, useProductsStore } from "@/hooks/pos/use-products";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useStore } from "@/hooks/pos/use-stores";
import { useToggleProductStatus } from "@/hooks/pos/use-toggle-product-status";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import {
  IconAlertCircle,
  IconEdit,
  IconFilterOff,
  IconPackageExport,
  IconPackageImport,
  IconPackageOff,
  IconPlus,
  IconPower,
  IconRefresh,
  IconSearchOff,
  IconTag,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { AddStockSheet } from "./add-stock-modal";
import { ProductDetailsSheet } from "./product-details-sheet";
import { RemoveStockSheet } from "./remove-stock-sheet";
import { ToggleStatusModal } from "./toggle-status-modal";

export default function ProductsList() {
  const {
    isLoading,
    _hasHydrated,
    totalCount,
    limit,
    offset,
    setPage,
    search,
    status,
    searchProducts,
    allProducts,
    paginatedProducts,
    fetchProducts,
    lastStoreId,
    setSearch,
  } = useProductsStore();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [productToToggle, setProductToToggle] = useState<Product | null>(null);
  const [productToAddStock, setProductToAddStock] = useState<Product | null>(
    null,
  );
  const [productToRemoveStock, setProductToRemoveStock] =
    useState<Product | null>(null);

  const { toggleStatus, isPending } = useToggleProductStatus();
  const syncErrors = useProductsStore((s) => s.syncErrors);
  const removeProduct = useProductsStore((s) => s.removeProduct);
  const { performSync } = useCreateProduct();
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;

  const productsWithErrors = useMemo(() => {
    return allProducts.filter(
      (p) => p.id.startsWith("temp-") && syncErrors[p.id],
    );
  }, [allProducts, syncErrors]);

  const successfulProducts = useMemo(() => {
    return paginatedProducts.filter(
      (p) => !p.id.startsWith("temp-") || !syncErrors[p.id],
    );
  }, [paginatedProducts, syncErrors]);

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.ceil(totalCount / limit) || 1;

  useEffect(() => {
    if (_hasHydrated && activeStoreId !== lastStoreId) {
      setPage(1);
      setSearch("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStoreId, _hasHydrated]);

  useEffect(() => {
    if (activeStoreId && _hasHydrated) {
      searchProducts();
    }
  }, [activeStoreId, _hasHydrated, offset, search, status, searchProducts]);

  useEffect(() => {
    fetchProducts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsSheetOpen(true);
  };

  const calculateFinalPrice = (price: number, tax: number) =>
    price + price * (tax / 100);

  const showSkeleton =
    !_hasHydrated || (isLoading && paginatedProducts.length === 0);

  if (showSkeleton) {
    return <GenericListSkeleton rows={limit} />;
  }

  if (!productPermissions.view) {
    return (
      <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
        Tu rol no tiene permisos para ver productos.
      </div>
    );
  }

  const showEmpty = paginatedProducts.length === 0 && !isLoading;

  if (showEmpty) {
    const isFiltered = status !== "all";
    const isSearching = search.trim() !== "";

    return (
      <div className="flex flex-col items-center justify-center min-h-100 p-8 border-2 border-dashed rounded-lg bg-muted/10">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              {isSearching ? (
                <IconSearchOff className="size-12 text-muted-foreground/50" />
              ) : isFiltered ? (
                <IconFilterOff className="size-12 text-muted-foreground/50" />
              ) : (
                <IconPackageOff className="size-12 text-muted-foreground/50" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {isSearching
                ? "Sin coincidencias"
                : isFiltered
                  ? `Sin productos ${status}`
                  : "No hay productos"}
            </EmptyTitle>
            <EmptyDescription>
              {isSearching
                ? `No encontramos nada para "${search}".`
                : isFiltered
                  ? `No se encontraron productos con el estado "${status}".`
                  : "Aún no hay productos en esta tienda."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {!isSearching && !isFiltered && productPermissions.create && (
              <Button variant="outline" className="gap-2">
                <IconPlus className="size-4" /> Crear primer producto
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
        "flex flex-col gap-8 transition-opacity duration-300",
        isLoading ? "opacity-60 pointer-events-none" : "opacity-100",
      )}
    >
      {/* Modales y Sheets */}
      <ToggleStatusModal
        product={productToToggle}
        onClose={() => setProductToToggle(null)}
        onConfirm={() => {
          if (productToToggle)
            toggleStatus(productToToggle.id, productToToggle.status);
          setProductToToggle(null);
        }}
        isPending={isPending}
      />
      <RemoveStockSheet
        product={productToRemoveStock}
        isOpen={!!productToRemoveStock}
        onClose={() => setProductToRemoveStock(null)}
      />
      <AddStockSheet
        product={productToAddStock}
        isOpen={!!productToAddStock}
        onClose={() => setProductToAddStock(null)}
      />
      <ProductDetailsSheet
        storeCountry="CO"
        product={selectedProduct}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
      >
        <span className="hidden" />
      </ProductDetailsSheet>

      {/* Sección de Errores de Sincronización */}
      {productsWithErrors.length > 0 && (
        <div className="flex flex-col gap-3 p-4 border-2 border-destructive/20 rounded-xl bg-destructive/5">
          <div className="flex items-center gap-2 px-1">
            <IconAlertCircle className="size-5 text-destructive" />
            <h3 className="font-semibold text-destructive uppercase text-xs tracking-widest">
              Sincronización Fallida
            </h3>
            <Badge variant="destructive" className="ml-auto">
              {productsWithErrors.length} pendiente(s)
            </Badge>
          </div>
          <GenericExpandableList
            columns={[]}
            statusBadge={() => {
              return <div></div>;
            }}
            detailGroups={[]}
            items={productsWithErrors}
            identifier={(p) => p.id}
            mainInfo={{
              title: (p) => p.name,
              subtitle: (p) => syncErrors[p.id] || "Error de red",
              image: (p) => p.image_url,
              fallbackIcon: <IconTag className="size-5 text-destructive/40" />,
              mobileSubtitle(item) {
                return "";
              },
            }}
            actions={[
              {
                label: () => "Reintentar",
                icon: () => <IconRefresh className="size-4" />,
                onClick: (p) => performSync(p.id, p.pendingPayload, null),
              },
              {
                label: () => "Descartar",
                icon: () => <IconPackageOff className="size-4" />,
                onClick: (p) => removeProduct(p.id),
                variant: "destructive",
              },
            ]}
          />
        </div>
      )}

      {/* Lista Principal */}
      <div className="flex flex-col gap-4">
        <GenericExpandableList
          items={successfulProducts}
          identifier={(p) => p.id}
          actionsLabel="Opciones"
          actions={[
            {
              label: () => "Editar",
              icon: () => <IconEdit className="size-4" />,
              onClick: (p) => openDetails(p),
              hidden: () => !productPermissions.update,
            },
            {
              label: () => "Agregar Stock",
              icon: () => <IconPackageImport className="size-4" />,
              onClick: (p) => setProductToAddStock(p),
              hidden: () => !productPermissions.stockIn,
            },
            {
              label: () => "Quitar Stock",
              icon: () => <IconPackageExport className="size-4" />,
              onClick: (p) => setProductToRemoveStock(p),
              hidden: () => !productPermissions.stockOut,
            },
            {
              label: (p) => (p.status === "active" ? "Desactivar" : "Activar"),
              icon: () => <IconPower className="size-4" />,
              onClick: (p) =>
                p.status === "active"
                  ? setProductToToggle(p)
                  : toggleStatus(p.id, p.status),
              hidden: () => !productPermissions.deactivate,
            },
          ]}
          mainInfo={{
            title: (p) => p.name,
            subtitle: (p) => p.barcode || "Sin código",
            mobileSubtitle: (p) => `$${(p.price || 0).toLocaleString()}`,
            image: (p) => p.image_url,
            fallbackIcon: (
              <IconTag className="size-5 text-muted-foreground/40" />
            ),
          }}
          columns={[
            {
              label: "Precio",
              render: (p) => `$${(p.price || 0).toLocaleString()}`,
            },
            {
              label: "Stock",
              render: (p) => (
                <span
                  className={cn(
                    "font-medium",
                    p.on_hand < 0
                      ? "text-red-600"
                      : p.on_hand <= 5
                        ? "text-orange-600"
                        : "text-primary",
                  )}
                >
                  {p.on_hand}
                </span>
              ),
            },
          ]}
          statusBadge={(p) => (
            <Badge
              variant={
                p.id.startsWith("temp-")
                  ? "outline"
                  : p.status === "active"
                    ? "default"
                    : "secondary"
              }
              className={p.id.startsWith("temp-") ? "animate-pulse" : ""}
            >
              {p.id.startsWith("temp-")
                ? "Sincronizando..."
                : p.status === "active"
                  ? "Activo"
                  : "Inactivo"}
            </Badge>
          )}
          detailGroups={[
            {
              items: [
                { label: "SKU", render: (p) => p.sku || "N/A" },
                {
                  label: "Categoría",
                  render: (p) => p.category_name || "Sin categoría",
                },
                {
                  label: "Costo",
                  render: (p) =>
                    productPermissions.viewCost
                      ? p.cost_price
                        ? `$${p.cost_price.toLocaleString()}`
                        : "-"
                      : "—",
                },
              ],
            },
            {
              items: [
                {
                  label: "Precio Final (+Tax)",
                  render: (p) =>
                    `$${calculateFinalPrice(p.price || 0, p.tax || 0).toLocaleString()}`,
                },
                {
                  label: "Actualizado",
                  render: (p) => new Date(p.updated_at).toLocaleDateString(),
                },
              ],
            },
          ]}
        />
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center pb-6">
          <PaginationTable
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
            isLoading={isLoading}
          />
        </div>
      )}
    </div>
  );
}
