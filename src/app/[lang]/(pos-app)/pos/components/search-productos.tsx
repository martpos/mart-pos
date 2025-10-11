"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import {
  LoaderCircleIcon,
  SearchIcon,
  Barcode,
  X,
  PackageOpen,
  DollarSign,
  Search,
  Plus,
  Zap,
  ZapOff,
  QrCode,
  Hash,
} from "lucide-react";
import React, { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDebounce } from "use-debounce";
import { useQueryState } from "nuqs";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "../hooks/useCartStore";

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  tax: number;
  barcode: string;
  category: string | null;
  quantity: number;
  on_hand: number;
}

export default function SearchProductos({
  storeId,
  cashRegisterId,
}: {
  storeId: string;
  cashRegisterId: string;
}) {
  const supabase = createClient();
  const id = useId();
  const [search, setSearch] = useQueryState("search", { defaultValue: "" });
  const [mode, setMode] = useQueryState("mode", { defaultValue: "search" });
  const [isLoading, setIsLoading] = useState(false);
  const [autoAddEnabled, setAutoAddEnabled] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);

  const { addItem } = useCartStore();
  const [debouncedSearch] = useDebounce(search, 400);

  // 🔄 Buscar productos desde Supabase
  useEffect(() => {
    const fetchProducts = async () => {
      if (!debouncedSearch || !storeId) {
        setProducts([]);
        return;
      }

      setIsLoading(true);

      const { data, error } = await supabase.rpc("search_products", {
        p_store_id: storeId,
        p_term: debouncedSearch,
        p_mode: mode,
      });

      if (error) {
        console.error("❌ Error al buscar productos:", error);
        setProducts([]);
      } else {
        setProducts(data || []);
      }

      setIsLoading(false);
    };

    fetchProducts();
  }, [debouncedSearch, mode, storeId, supabase, cashRegisterId]);

  // ✅ Auto agregar en modo escaneo
  useEffect(() => {
    if (
      mode === "scan" &&
      autoAddEnabled &&
      products.length === 1 &&
      debouncedSearch.trim() !== ""
    ) {
      addItem(cashRegisterId, {
        ...products[0],
        quantity: 1,
        category: "None",
      });
      setSearch("");
    }
  }, [products, mode, autoAddEnabled, debouncedSearch, addItem, setSearch]);

  const toggleMode = () => {
    setMode(mode === "search" ? "scan" : "search");
    setSearch("");
    setProducts([]);
  };

  const clearSearch = () => {
    setSearch("");
    setProducts([]);
  };

  const handleAddToCart = (product: Product) => {
    addItem(cashRegisterId, { ...product, quantity: 1, category: "None" });
  };

  return (
    <div>
      <main className="flex flex-col flex-1 gap-5 p-5">
        <h1 className="text-2xl font-bold">Punto de Venta</h1>
      </main>

      {/* 🔎 Buscador */}
      <div className="*:not-first:mt-2 space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor={id} className="font-medium text-sm">
            {mode === "search"
              ? "Buscar producto"
              : "Escanear código de barras"}
          </Label>

          {mode === "scan" && (
            <Button
              variant={autoAddEnabled ? "default" : "outline"}
              size="sm"
              onClick={() => setAutoAddEnabled((prev) => !prev)}
              title={
                autoAddEnabled
                  ? "Desactivar agregado automático"
                  : "Activar agregado automático"
              }
            >
              {autoAddEnabled ? (
                <>
                  <Zap className="h-4 w-4 mr-1" /> Auto-agregar ON
                </>
              ) : (
                <>
                  <ZapOff className="h-4 w-4 mr-1" /> Auto-agregar OFF
                </>
              )}
            </Button>
          )}
        </div>

        <div className="relative flex">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleMode}
            className="absolute left-1 top-1/2 -translate-y-1/2 z-10"
            title={
              mode === "search" ? "Cambiar a escáner" : "Cambiar a búsqueda"
            }
          >
            {mode === "search" ? (
              <SearchIcon size={18} />
            ) : (
              <Barcode size={18} />
            )}
          </Button>

          <Input
            id={id}
            className="ps-10 pe-10"
            placeholder={
              mode === "search"
                ? "Buscar por nombre, SKU o código..."
                : "Escanea el código..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />

          <div className="absolute inset-y-0 end-0 flex items-center justify-center pe-2">
            {isLoading ? (
              <LoaderCircleIcon
                className="animate-spin text-muted-foreground/80"
                size={18}
              />
            ) : search ? (
              <Button
                type="button"
                onClick={clearSearch}
                title="Limpiar búsqueda"
                variant="ghost"
                size="icon"
                className="m-0"
              >
                <X className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {/* 📦 Resultados */}
      <div className="mt-6 min-h-[250px]">
        {!debouncedSearch && !isLoading && (
          <div className="border border-dashed rounded-lg p-6 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
            <Search className="h-8 w-8 opacity-60" />
            <p className="text-base font-medium">
              Comienza escribiendo el nombre, SKU o escanea un código
            </p>
          </div>
        )}

        {debouncedSearch && !isLoading && (
          <>
            <h3 className="text-sm font-medium mb-2 text-muted-foreground">
              Resultados ({products.length})
            </h3>
            {products.length === 0 ? (
              <div className="text-sm text-muted-foreground border border-dashed p-4 rounded-md text-center">
                No se encontraron productos para
                <strong>{debouncedSearch}</strong>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="border rounded-lg p-4 shadow-sm bg-card hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <PackageOpen className="text-primary" size={18} />
                      <h4 className="font-semibold text-foreground truncate">
                        {product.name}
                      </h4>
                    </div>

                    {/* 🔢 SKU */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                      <Hash size={14} /> SKU: {product.sku}
                    </div>

                    {/* 🧾 Código de barras */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                      <QrCode size={14} /> {product.barcode}
                    </div>

                    {/* 💰 Precio + IVA */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="text-sm text-foreground font-medium flex flex-col">
                        <span>
                          <DollarSign size={14} /> ${product.price.toFixed(2)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          IVA: {(product.tax * 100).toFixed(0)}%
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="opacity-90 group-hover:opacity-100 transition-all"
                        onClick={() => handleAddToCart(product)}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Agregar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
