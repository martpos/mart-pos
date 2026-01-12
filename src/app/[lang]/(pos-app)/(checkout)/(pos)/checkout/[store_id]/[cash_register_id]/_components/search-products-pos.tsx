"use client";

import { useCartStore } from "@/app/[lang]/(pos-app)/(checkout)/hooks/use-cart-checkout";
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
import { useSidebar } from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { createClient } from "@/lib/supabase/client";
import { IconShoppingCart } from "@tabler/icons-react";
import {
  IconBarcode,
  IconLoader,
  IconSearch,
  IconBolt,
  IconBoltFilled,
} from "@tabler/icons-react";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ProductCard } from "./product-card";
import { useProgressStore } from "@/hooks/use-progress-store";
import { useOnboardingTracker } from "@/hooks/use-onboarding-tracker";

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
  expiration_date: string;
  has_expiration: boolean;
  secondary_price: number | null;
  tertiary_price: number | null;
  image_url: string | null;
}

export default function SearchProductos({
  storeId,
  cashRegisterId,
  cashRegisterName,
  currentEmployee,
  storeCountry,
}: {
  storeId: string;
  cashRegisterId: string;
  cashRegisterName: string;
  currentEmployee: any;
  storeCountry: string;
}) {
  const { t } = useTranslation("checkout", { keyPrefix: "searchProducts" });

  const supabase = createClient();
  const [mode, setMode] = useQueryState("mode", {
    defaultValue: "scan",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [autoAddEnabled, setAutoAddEnabled] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [scanValue, setScanValue] = useQueryState("search");
  const [searchValue, setSearchValue] = useQueryState("search");
  const [autoSearch, setAutoSearch] = useQueryState("auto-search");
  const { toggleSidebar } = useSidebar();
  const { salesCompleted } = useProgressStore();
  const { trackStep } = useOnboardingTracker();

  const { addItem, getItems } = useCartStore();
  const items = getItems(cashRegisterId);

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
        console.log("❌ Error al buscar productos:", error);
        setProducts([]);
      } else {
        setProducts(data || []);
      }

      setIsLoading(false);
      setHasSearched(true);
    },
    [storeId, mode, scanValue, searchValue, supabase]
  );

  const [animateCount, setAnimateCount] = useState(false);
  const prevTotalRef = useRef(
    items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (totalItems > prevTotalRef.current) {
      setAnimateCount(true);
      const timeout = setTimeout(() => setAnimateCount(false), 300);
      return () => clearTimeout(timeout);
    }
    prevTotalRef.current = totalItems;
  }, [totalItems]);

  useEffect(() => {
    if (autoSearch === "on") {
      const query = mode === "scan" ? scanValue : searchValue;

      if (query && query.trim() !== "") {
        fetchProducts(query);
        setAutoSearch("off");
      }
    }
  }, [autoSearch, mode, scanValue, searchValue, fetchProducts, setAutoSearch]);

  useEffect(() => {
    if (mode === "scan" && scanValue?.trim() !== "") {
      const delay = setTimeout(() => {
        fetchProducts(scanValue ?? "");
      }, 300);
      return () => clearTimeout(delay);
    }
  }, [scanValue, mode, storeId, fetchProducts]);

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
      if (salesCompleted === 0) {
        trackStep("first_sale", "started");
      }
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

  const handleAddToCart = (product: Product & { selectedPrice?: number }) => {
    addItem(cashRegisterId, {
      ...product,
      price: product.selectedPrice ?? product.price,
      quantity: 1,
      category: "None",
    });
    if (salesCompleted === 0) {
      trackStep("first_sale", "started");
    }
  };

  return (
    <div className="py-5 w-full pb-0 h-full overflow-scroll">
      <div className="flex flex-col h-full">
        {/* HEADER */}
        <div className="flex px-7 items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            {t("posTitle")}
            <Badge variant={"secondary"}>{cashRegisterName}</Badge>
          </h1>

          <div className="flex items-center gap-2 sm:gap-3">
            <TooltipProvider>
              <div className="flex items-center gap-4">
                {/* AUTO ADD */}
                {mode === "scan" && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant={autoAddEnabled ? "secondary" : "ghost"}
                        size="icon-sm"
                        onClick={() => setAutoAddEnabled((prev) => !prev)}
                      >
                        {autoAddEnabled ? (
                          <IconBoltFilled className="h-5 w-5" />
                        ) : (
                          <IconBolt className="h-5 w-5" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {autoAddEnabled ? t("autoAddOn") : t("autoAddOff")}
                    </TooltipContent>
                  </Tooltip>
                )}

                {/* MODE TOGGLES */}
                <div className="flex items-center gap-1 rounded-lg border border-border">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant={mode === "search" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={mode === "scan" ? toggleMode : undefined}
                        aria-label={t("modeSearchTooltip")}
                      >
                        <IconSearch className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {t("modeSearchTooltip")}
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant={mode === "scan" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={mode === "search" ? toggleMode : undefined}
                        aria-label={t("modeScanTooltip")}
                      >
                        <IconBarcode className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {t("modeScanTooltip")}
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </TooltipProvider>
          </div>
        </div>

        {/* INPUT */}
        <div className="px-7 mt-4">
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
                  ? t("placeholderSearch")
                  : t("placeholderScan")
              }
            />

            <InputGroupAddon onClick={toggleMode}>
              {mode === "search" ? (
                <IconSearch size={18} />
              ) : (
                <IconBarcode size={18} />
              )}
            </InputGroupAddon>

            {mode === "search" && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  onClick={() => searchValue && fetchProducts(searchValue)}
                >
                  {t("buttonSearch")}
                </InputGroupButton>
              </InputGroupAddon>
            )}

            {mode === "scan" && scanValue && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton onClick={clearSearch}>
                  {t("buttonClear")}
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
        </div>

        {/* CONTENT */}
        <div className="flex-1 px-7 py-3 overflow-y-auto mt-6">
          {/* EMPTY START */}
          {!isLoading &&
            !searchValue &&
            !scanValue &&
            products.length === 0 && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <IconSearch />
                  </EmptyMedia>
                  <EmptyTitle>{t("emptyStartTitle")}</EmptyTitle>
                  <EmptyDescription>
                    {t("emptyStartDescription")}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}

          {/* NO RESULTS */}
          {!isLoading &&
            hasSearched &&
            (searchValue || scanValue) &&
            products.length === 0 && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <IconSearch />
                  </EmptyMedia>
                  <EmptyTitle>{t("emptyNoResultsTitle")}</EmptyTitle>
                  <EmptyDescription>
                    {t("emptyNoResultsDescription")}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}

          {/* RESULTS */}
          {!isLoading && products.length > 0 && (
            <>
              <h3 className="text-sm font-medium mb-2 text-muted-foreground">
                {t("resultsFound")}: {products.length}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {products
                  .sort((a, b) => {
                    const stockA = a.on_hand ?? 0;
                    const stockB = b.on_hand ?? 0;
                    if (stockA === 0 && stockB > 0) return 1;
                    if (stockA > 0 && stockB === 0) return -1;
                    return 0;
                  })
                  .map((product) => (
                    <ProductCard
                      storeCountry={storeCountry}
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
                        expiration_date: product.expiration_date,
                        has_expiration: product.has_expiration,
                        image_url: product.image_url,
                        secondary_price: product.secondary_price,
                        tertiary_price: product.tertiary_price,
                      }}
                      cashRegisterId={cashRegisterId}
                      requirePin={currentEmployee.requieres_pin_cash_register}
                      storeId={storeId}
                      onAddToCart={(selectedPrice) =>
                        handleAddToCart({ ...product, price: selectedPrice })
                      }
                    />
                  ))}
              </div>
            </>
          )}

          {/* PRESS ENTER */}
          {!isLoading &&
            searchValue &&
            products.length === 0 &&
            mode === "search" &&
            !hasSearched && (
              <div className="text-center whitespace-normal break-words text-muted-foreground py-8 flex flex-wrap items-center justify-center gap-2">
                {t("pressEnterToSearch")}{" "}
                <span className="text-foreground">{searchValue}</span>
              </div>
            )}

          {!isLoading &&
            scanValue &&
            products.length === 0 &&
            mode === "scan" &&
            !hasSearched && (
              <div className="text-center whitespace-normal break-words text-muted-foreground py-8 flex flex-wrap items-center justify-center gap-2">
                {t("autoScanning")}{" "}
                <span className="text-foreground font-semibold">
                  {scanValue}
                </span>
              </div>
            )}

          {isLoading && (
            <div className="text-center text-muted-foreground py-8 flex items-center justify-center gap-2">
              <IconLoader className="animate-spin w-4" /> {t("loading")}
            </div>
          )}
        </div>

        <div className="border-t border-border/80 h-14 flex items-center justify-center text-center">
          <div className="flex md:hidden items-center justify-between w-full px-5">
            <p className="text-sm text-muted-foreground">
              {t("mobileFooterProducts")} -{" "}
              <span
                className={`numeric font-bold transition-transform duration-300 ${
                  animateCount ? "scale-125 text-green-500" : ""
                }`}
              >
                ({totalItems})
              </span>
            </p>
            <Button onClick={toggleSidebar} variant={"secondary"} size={"icon"}>
              <IconShoppingCart />
            </Button>
          </div>

          <span className="text-xs max-md:hidden text-muted-foreground opacity-80">
            {t("storeFooter")}
          </span>
        </div>
      </div>
    </div>
  );
}
