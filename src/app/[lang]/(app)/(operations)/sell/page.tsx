// @/app/.../page.tsx
"use client";
import { usePOSSearchStore } from "@/pos/hooks/use-pos-search-store";
import { useCartStore } from "@/pos/hooks/use-cart-checkout";
import { ProductCardSearch } from "./_components/product-card-search";
import { Product } from "@/pos/hooks/use-products";
import { useStore } from "@/pos/hooks/use-stores";
import { CountryCode } from "@/lib/country-config";
import { usePOSCashSession } from "@/pos/hooks/use-pos-cash-session";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import { OpenCashSessionModal } from "./_components/open-cash-session-modal";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function POSPage() {
  const { searchQuery, searchResults, isSearching, searchMode } =
    usePOSSearchStore();
  const { addItem } = useCartStore();
  const { selectedRegister } = useCashRegisterStore();
  const { activeStore } = useStore();
  const { status: cashStatus, refresh: refreshCashSession } = usePOSCashSession(
    activeStore?.id,
    selectedRegister?.id,
  );
  const cachedSession = useCashRegisterStore((state) => {
    if (!activeStore || !selectedRegister) return null;
    return (
      state.sessionsByKey[`${activeStore.id}:${selectedRegister.id}`] ?? null
    );
  });
  const [openCashModal, setOpenCashModal] = useState(false);

  const toCartItem = (product: Product, selectedPrice: number) => ({
    id: product.id,
    name: product.name,
    sku: product.sku ?? "",
    price: selectedPrice,
    tax: product.tax,
    barcode: product.barcode ?? "",
    category: product.category_name ?? "",
    quantity: 1,
    on_hand: product.on_hand,
    secondary_price: product.secondary_price ?? null,
    tertiary_price: product.tertiary_price ?? null,
    image_url: product.image_url ?? null,
    expiration_date: "",
    has_expiration: product.has_expiration ?? false,
    last_updated: new Date().toISOString(),
  });

  const handleAdd = (product: Product, selectedPrice: number) => {
    if (!selectedRegister) return;
    addItem(selectedRegister.id, toCartItem(product, selectedPrice));
  };

  const uniqueResults = Array.from(
    new Map(searchResults.map((p) => [p.id, p])).values(),
  );

  const isClosed =
    cachedSession?.status === "closed" || cashStatus === "closed";

  if (isClosed && selectedRegister) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <div className="w-full max-w-lg rounded-xl border border-dashed bg-muted/10 p-6">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Estado de caja
          </div>
          <div className="mt-1 text-lg font-semibold">Caja cerrada</div>
          <div className="mt-2 text-sm text-muted-foreground">
            Debes abrir la caja registradora para comenzar a vender.
          </div>
          <div className="mt-4">
            <Button className="w-full" onClick={() => setOpenCashModal(true)}>
              Abrir caja
            </Button>
          </div>
        </div>
        {selectedRegister && activeStore && (
          <OpenCashSessionModal
            open={openCashModal}
            onOpenChange={setOpenCashModal}
            storeId={activeStore.id}
            cashRegisterId={selectedRegister.id}
            requirePin={!!activeStore.requieres_pin_cash_register}
            onOpened={refreshCashSession}
          />
        )}
      </div>
    );
  }

  if (!searchQuery.trim() && !isSearching) {
    return (
      <div className="p-10 text-center">
        <div className="mx-auto max-w-md p-6 text-sm text-muted-foreground">
          {searchMode === "scan"
            ? "Escanea un código de barras para agregarlo al carrito."
            : "Realiza una búsqueda y presiona Enter."}
        </div>
      </div>
    );
  }

  if (!isSearching && uniqueResults.length === 0) {
    return (
      <div className="p-10 text-center">
        <div className="mx-auto max-w-md p-6 text-sm text-muted-foreground">
          No se encontraron resultados para {searchQuery}
        </div>
      </div>
    );
  }

  const storeCountry =
    ((activeStore as any)?.country as CountryCode) ?? ("US" as CountryCode);

  return (
    <>
      <div
        className="p-4 pt-5 grid max-[430px]:grid-cols-1 max-[650px]:grid-cols-2 max-[768px]:grid-cols-3 min-[900px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
  gap-5"
      >
        {uniqueResults.map((product) => (
          <ProductCardSearch
            key={product.id}
            product={product}
            onAddToCart={(selectedPrice) => handleAdd(product, selectedPrice)}
            storeCountry={storeCountry}
          />
        ))}
      </div>
      {selectedRegister && activeStore && (
        <OpenCashSessionModal
          open={openCashModal}
          onOpenChange={setOpenCashModal}
          storeId={activeStore.id}
          cashRegisterId={selectedRegister.id}
          requirePin={!!activeStore.requieres_pin_cash_register}
          onOpened={refreshCashSession}
        />
      )}
    </>
  );
}
