"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { createClient } from "@/lib/supabase/client";
import { Label } from "@radix-ui/react-label";
import { IconSearch } from "@tabler/icons-react";
import { Barcode, Loader, Search, SearchIcon, Zap, ZapOff } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { useCartStore } from "../hooks/useCartStore";
import { ProductCard } from "./product-card";
import { Kbd } from "@/components/ui/kbd";
import { useQueryState } from "nuqs";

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
  cashRegisterName,
  currentEmployee,
}: {
  storeId: string;
  cashRegisterId: string;
  cashRegisterName: string;
  currentEmployee: any;
}) {
  const supabase = createClient();
  const id = useId();

  const [mode, setMode] = useQueryState("mode");
  const [isLoading, setIsLoading] = useState(false);
  const [autoAddEnabled, setAutoAddEnabled] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [scanValue, setScanValue] = useQueryState("search");
  const [searchValue, setSearchValue] = useQueryState("search");
  const [autoSearch, setAutoSearch] = useQueryState("auto-search");

  const { addItem } = useCartStore();

  // 📦 Buscar productos desde Supabase
  const fetchProducts = useCallback(
    async (term?: string) => {
      const query = term ?? (mode === "scan" ? scanValue : searchValue);

      if (!query || !storeId) {
        setProducts([]);
        return;
      }

      setIsLoading(true);

      const { data, error } = await supabase.rpc("search_products", {
        p_store_id: storeId,
        p_term: query,
        p_mode: mode,
      });

      if (error) {
        console.error("❌ Error al buscar productos:", error);
        setProducts([]);
      } else {
        setProducts(data || []);
      }

      setIsLoading(false);
      setHasSearched(true);
    },
    [storeId, mode, scanValue, searchValue, supabase]
  );

  // 🧠 Ejecutar búsqueda automática si autoSearch está activado
  useEffect(() => {
    if (autoSearch === "on") {
      const query = mode === "scan" ? scanValue : searchValue;

      if (query && query.trim() !== "") {
        console.log("🔍 AutoSearch activado: buscando automáticamente...");
        fetchProducts(query);
        // 🔕 Desactivar autoSearch después de buscar
        setAutoSearch("off");
      }
    }
  }, [autoSearch, mode, scanValue, searchValue, fetchProducts, setAutoSearch]);

  // 🔄 Buscar automáticamente en modo escáner
  useEffect(() => {
    if (mode === "scan" && scanValue?.trim() !== "") {
      const delay = setTimeout(() => {
        fetchProducts(scanValue ?? "");
      }, 300); // debounce corto
      return () => clearTimeout(delay);
    }
  }, [scanValue, mode, storeId]);

  // 🧹 Limpiar resultados cuando el input esté vacío en modo búsqueda
  useEffect(() => {
    if (mode === "search" && searchValue?.trim() === "") {
      setProducts([]);
      setIsLoading(false);
      setHasSearched(false);
    }
  }, [searchValue, mode]);

  useEffect(() => {
    if (mode === "scan" && scanValue?.trim() === "") {
      setProducts([]);
      setIsLoading(false);
      setHasSearched(false);
    }
  }, [scanValue, mode]);

  // ✅ Auto agregar en modo escáner si hay un solo producto
  useEffect(() => {
    if (
      mode === "scan" &&
      autoAddEnabled &&
      products.length === 1 &&
      scanValue?.trim() !== ""
    ) {
      addItem(cashRegisterId, {
        ...products[0],
        quantity: 1,
        category: "None",
      });
      clearSearch();
    }
  }, [products, mode, autoAddEnabled, scanValue, addItem, cashRegisterId]);

  const toggleMode = () => {
    setMode(mode === "search" ? "scan" : "search");
    setProducts([]);
    setScanValue("");
    setSearchValue("");
    setHasSearched(false);
  };

  const clearSearch = () => {
    setProducts([]);
    setScanValue("");
    setSearchValue("");
    setHasSearched(false);
  };

  const handleAddToCart = (product: Product) => {
    addItem(cashRegisterId, { ...product, quantity: 1, category: "None" });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex px-7 items-center justify-between">
        {/* 📍 Título */}
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          POS
          <Badge variant={"secondary"}>{cashRegisterName}</Badge>
        </h1>

        {/* ⚙️ Barra de acciones */}
        <div className="flex items-center gap-2 sm:gap-3">
          <TooltipProvider>
            <div className="flex items-center gap-4">
              {mode === "scan" && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={autoAddEnabled ? "secondary" : "ghost"}
                      size="icon-sm"
                      onClick={() => setAutoAddEnabled((prev) => !prev)}
                    >
                      {autoAddEnabled ? (
                        <Zap className="h-5 w-5" />
                      ) : (
                        <ZapOff className="h-5 w-5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {autoAddEnabled
                      ? "Desactivar auto-agregado"
                      : "Activar auto-agregado"}
                  </TooltipContent>
                </Tooltip>
              )}

              {/* 🔁 Cambiar modo */}
              <div className="flex items-center gap-1 rounded-lg border border-border">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant={mode === "search" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={mode === "scan" ? toggleMode : undefined}
                      aria-label="Modo búsqueda"
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    Buscar por texto
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant={mode === "scan" ? "secondary" : "ghost"}
                      size="sm"
                      onClick={mode === "search" ? toggleMode : undefined}
                      aria-label="Modo escáner"
                    >
                      <Barcode className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Escanear código</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </TooltipProvider>
        </div>
      </div>

      {/* 🔎 Campo de búsqueda / escaneo */}
      <div className="px-7 mt-4">
        <Label htmlFor={id} className="font-medium text-sm mb-1 block">
          {mode === "search" ? "Buscar producto" : "Escanear código de barras"}
        </Label>

        <InputGroup>
          <InputGroupInput
            value={mode === "scan" ? (scanValue ?? "") : (searchValue ?? "")}
            onChange={(e) =>
              mode === "scan"
                ? setScanValue(e.target.value)
                : setSearchValue(e.target.value)
            }
            onKeyDown={(e) =>
              e.key === "Enter" &&
              mode === "search" &&
              searchValue &&
              fetchProducts(searchValue)
            }
            placeholder={
              mode === "search"
                ? "Buscar por nombre, SKU o código..."
                : "Escanea el código..."
            }
          />
          <InputGroupAddon onClick={toggleMode}>
            {mode === "search" ? (
              <SearchIcon size={18} />
            ) : (
              <Barcode size={18} />
            )}
          </InputGroupAddon>

          {mode === "search" && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                onClick={() => searchValue && fetchProducts(searchValue)}
              >
                Search
              </InputGroupButton>
            </InputGroupAddon>
          )}
          {mode === "scan" && scanValue && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton onClick={clearSearch}>Clear</InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>

      {/* 📦 Resultados */}
      <div className="flex-1 px-7 py-3 overflow-y-auto mt-6">
        {!isLoading && !searchValue && !scanValue && products.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconSearch />
              </EmptyMedia>
              <EmptyTitle>Busca un producto para empezar</EmptyTitle>
              <EmptyDescription>
                Ingresa el nombre, SKU o código de barras para encontrar
                productos.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        {!isLoading &&
          hasSearched &&
          (searchValue || scanValue) &&
          products.length === 0 && (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconSearch />
                </EmptyMedia>
                <EmptyTitle>Sin resultados</EmptyTitle>
                <EmptyDescription>
                  No se encontraron productos que coincidan con tu búsqueda.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}

        {!isLoading && products.length > 0 && (
          <>
            <h3 className="text-sm font-medium mb-2 text-muted-foreground">
              Resultados encontrados: {products.length}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {products
                // 🧮 Primero ordenamos: los que tienen stock > 0 van antes
                .sort((a, b) => {
                  const stockA = a.on_hand ?? 0;
                  const stockB = b.on_hand ?? 0;
                  if (stockA === 0 && stockB > 0) return 1; // a después
                  if (stockA > 0 && stockB === 0) return -1; // a antes
                  return 0; // mantener el orden relativo
                })
                // 🧱 Luego renderizamos normalmente
                .map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      barcode: product.barcode,
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      sku: product.sku,
                      tax: product.tax,
                      category: product.category!,
                      stock: product.on_hand,
                    }}
                    cashRegisterId={cashRegisterId}
                    requirePin={currentEmployee.requieres_pin_cash_register}
                    storeId={storeId}
                    onAddToCart={() => handleAddToCart(product)}
                  />
                ))}
            </div>
          </>
        )}

        {!isLoading &&
          searchValue &&
          products.length === 0 &&
          mode === "search" &&
          !hasSearched && (
            <div className="text-center text-muted-foreground py-8 flex items-center justify-center gap-2">
              Presiona <Kbd>Enter</Kbd> o haz clic en
              <span className="text-sm font-semibold">Buscar</span> para
              encontrar: <span className="text-foreground">{searchValue}</span>
            </div>
          )}
        {!isLoading &&
          scanValue &&
          products.length === 0 &&
          mode === "scan" &&
          !hasSearched && (
            <div className="text-center text-muted-foreground py-8 flex items-center justify-center gap-2">
              Escaneando automáticamente código:
              <span className="text-foreground font-semibold">{scanValue}</span>
            </div>
          )}

        {isLoading && (
          <div className="text-center text-muted-foreground py-8 flex items-center justify-center gap-2">
            <Loader className="animate-spin w-4" /> Buscando productos…
          </div>
        )}
      </div>
      <div className="border-t bg-card border-border/80 h-8 flex items-center justify-center text-center">
        <span className="text-xs text-muted-foreground opacity-80">
          martpos.app
        </span>
      </div>
    </div>
  );
}
