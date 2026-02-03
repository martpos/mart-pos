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
import GenericExpandableList from "@/pos/components/expandable-list";
import { GenericListSkeleton } from "@/pos/components/expandable-list-skeleton";
import PaginationTable from "@/pos/components/pagination-table";
import { Product, useProductsStore } from "@/pos/hooks/use-products";
import { useStore } from "@/pos/hooks/use-stores";
import { useCreateProduct } from "@/pos/hooks/use-create-product";
import {
  IconCloudUpload,
  IconEdit,
  IconEye,
  IconFilterOff,
  IconPackageExport,
  IconPackageImport,
  IconPackageOff,
  IconPlus,
  IconPower,
  IconSearchOff,
  IconTag,
  IconAlertCircle,
  IconRefresh,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { ProductDetailsSheet } from "./product-details-sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToggleProductStatus } from "@/pos/hooks/use-toggle-product-status";
import { ToggleStatusModal } from "./toggle-status-modal";
import { AddStockSheet } from "./add-stock-modal";
import { RemoveStockSheet } from "./remove-stock-sheet";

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
    lastParams,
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
  const fetchProducts = useProductsStore((state) => state.fetchProducts);
  const isMobile = useIsMobile();
  const paginatedProducts = useProductsStore(
    (state) => state.paginatedProducts,
  );
  const { performSync } = useCreateProduct();
  const activeStoreId = useStore((state) => state.activeStore?.id);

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

  const isNavigating =
    isLoading &&
    (paginatedProducts.length === 0 || lastParams?.page !== currentPage);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const openDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsSheetOpen(true);
  };

  const calculateFinalPrice = (price: number, tax: number) =>
    price + price * (tax / 100);

  const handleToggleClick = (product: Product) => {
    if (product.status === "active") {
      setProductToToggle(product);
    } else {
      toggleStatus(product.id, product.status);
    }
  };

  const confirmToggle = () => {
    if (productToToggle) {
      toggleStatus(productToToggle.id, productToToggle.status);
      setProductToToggle(null);
    }
  };

  useEffect(() => {
    if (activeStoreId && _hasHydrated) {
      searchProducts();
      fetchProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStoreId, fetchProducts, _hasHydrated, offset, search, status]);

  if (!_hasHydrated || isNavigating) {
    return <GenericListSkeleton rows={limit} />;
  }

  if (paginatedProducts.length === 0) {
    const isFiltered = status !== "all";
    const isSearching = search.trim() !== "";

    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8 border-2 border-dashed rounded-lg bg-muted/10">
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
            {!isSearching && !isFiltered && (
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
    <div className="flex flex-col gap-8">
      <ToggleStatusModal
        product={productToToggle}
        onClose={() => setProductToToggle(null)}
        onConfirm={confirmToggle}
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
            items={productsWithErrors}
            identifier={(p) => p.id}
            actionsLabel="Opciones de Error"
            actions={[
              {
                label: () => "Reintentar ahora",
                icon: () => <IconRefresh className="size-4 text-blue-500" />,
                onClick: (p) => performSync(p.id, p.pendingPayload, null),
              },
              {
                label: () => "Descartar",
                icon: () => (
                  <IconPackageOff className="size-4 text-destructive" />
                ),
                onClick: (p) => removeProduct(p.id),
                variant: "destructive",
              },
            ]}
            mainInfo={{
              title: (p) => p.name,
              subtitle: (p) => syncErrors[p.id] || "Error de red",
              mobileSubtitle: () => "Error al crear",
              image: (p) => p.image_url,
              fallbackIcon: <IconTag className="size-5 text-destructive/40" />,
            }}
            columns={[
              {
                label: "Precio",
                render: (p) => `$${(p.price || 0).toLocaleString()}`,
              },
              {
                label: "Acción",
                render: () => (
                  <span className="text-destructive font-bold text-[10px]">
                    REINTENTO REQUERIDO
                  </span>
                ),
              },
            ]}
            statusBadge={() => <Badge variant="destructive">Error</Badge>}
            detailGroups={[
              {
                items: [
                  {
                    label: "¿Que ocurrio?",
                    render: (p) => syncErrors[p.id] || "Error de red",
                  },
                ],
              },
            ]}
          />
        </div>
      )}

      <div className="flex flex-col gap-4">
        <GenericExpandableList
          items={successfulProducts}
          identifier={(p) => p.id}
          actionsLabel="Opciones de Producto"
          actions={[
            {
              label: () => "Editar producto",
              icon: () => <IconEdit className="size-4" />,
              onClick: (p) => openDetails(p),
            },
            {
              label: () => "Agregar Stock",
              icon: () => (
                <IconPackageImport className="size-4 text-blue-500" />
              ),
              onClick: (p) => setProductToAddStock(p),
            },
            {
              label: () => "Quitar Stock",
              icon: () => (
                <IconPackageExport className="size-4 text-orange-500" />
              ),
              onClick: (p) => setProductToRemoveStock(p), // <--- Cambia el console.log por esto
            },
            {
              label: (p) => (p.status === "active" ? "Desactivar" : "Activar"),
              icon: (p) => (
                <IconPower
                  className={cn(
                    "size-4",
                    p.status === "active"
                      ? "text-destructive"
                      : "text-green-500",
                  )}
                />
              ),
              onClick: (p) => handleToggleClick(p),
            },
          ]}
          mainInfo={{
            title: (p) => p.name,
            subtitle: (p) => p.barcode || "Sin código de barras",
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
              render: (p) => {
                const isNegative = p.on_hand < 0;
                const isLow = p.on_hand >= 0 && p.on_hand <= 5;
                return (
                  <span
                    className={cn(
                      "rounded-full text-sm!",
                      isNegative && "text-red-700 dark:text-red-400",
                      isLow && "text-orange-700 dark:text-orange-300",
                      !isNegative && !isLow && "text-primary",
                    )}
                  >
                    {p.on_hand}
                  </span>
                );
              },
            },
          ]}
          statusBadge={(p) => {
            if (p.id.startsWith("temp-")) {
              return (
                <Badge
                  variant="outline"
                  className="animate-pulse border-orange-500 text-orange-500 gap-1"
                >
                  <IconCloudUpload className="size-3" /> Sincronizando...
                </Badge>
              );
            }
            return (
              <Badge
                variant={p.status === "active" ? "secondary" : "destructive"}
              >
                {p.status === "active" ? "Activo" : "Inactivo"}
              </Badge>
            );
          }}
          detailGroups={[
            ...(isMobile
              ? [
                  {
                    items: [
                      {
                        label: "Precio",
                        render: (p: Product) => `$${p.price.toLocaleString()}`,
                      },
                      {
                        label: "Stock",
                        render: (p: Product) => p.on_hand.toString(),
                      },
                    ],
                  },
                ]
              : []),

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
                    p.cost_price ? `$${p.cost_price.toLocaleString()}` : "-",
                },
              ],
            },

            {
              items: [
                {
                  label: "Precio Final",
                  render: (p) =>
                    `$${calculateFinalPrice(p.price || 0, p.tax || 0).toLocaleString()}`,
                },
                {
                  label: "Secondary Price",
                  render: (p) =>
                    p.secondary_price
                      ? `$${p.secondary_price.toLocaleString()}`
                      : "-",
                },
                {
                  label: "Tertiary Price",
                  render: (p) =>
                    p.tertiary_price
                      ? `$${p.tertiary_price.toLocaleString()}`
                      : "-",
                },
              ],
            },
            {
              items: [
                {
                  label: "Creado",
                  render: (p) => new Date(p.created_at).toLocaleDateString(),
                },
                {
                  label: "Actualizado",
                  render: (p) => new Date(p.updated_at).toLocaleDateString(),
                },
                {
                  label: "Status",
                  render: (p) => p.status || "Sin categoría",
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
            onPageChange={handlePageChange}
            isLoading={isLoading}
          />
        </div>
      )}
    </div>
  );
}
