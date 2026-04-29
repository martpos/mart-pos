"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCurrentLocale } from "next-i18n-router/client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

// Icons & Utils
import i18nConfig from "@/i18n-config";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { getRolePanelRoute } from "@features/pos";
import { bgGradient } from "@/lib/ui/bg-gradient";
import { cn } from "@/lib/utils";
import { useSellFocusMode } from "../_hooks/use-sell-focus-mode";
import {
  IconBarcode,
  IconCashRegister,
  IconChevronLeft,
  IconDialpad,
  IconDots,
  IconMaximize,
  IconMinimize,
  IconLock,
  IconLockOpen,
  IconSearch,
  IconSlash,
  IconSmartHome,
  IconX,
  IconKeyboard,
  IconMoon,
  IconPalette,
  IconSettings,
  IconSun,
  IconDeviceDesktop,
  IconFlask,
  IconBuildingStore,
} from "@tabler/icons-react";

// Hooks & Stores
import { useOnlineStatus } from "@shared/hooks";
import { useKeyboardShortcuts } from "@shared/hooks";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useCartStore,
  usePOSSales,
  usePOSSession,
  type POSSessionEmployee,
  fetchPOSContextWithQueryClient,
} from "@features/pos";
import {
  useCashRegisterStore,
  useCashRegisters,
  usePOSCashSession,
} from "@features/cash-registers";
import { usePOSSearchStore } from "@features/pos";
import {
  useProductSearch,
  type SellableProduct,
  useProductsStore,
} from "@features/inventory";
import {
  invalidateStoreBusinessOverviewQuery,
  useStore,
  type StoreData,
  useActiveStoreEnvironment,
  useStoreAccess,
} from "@features/stores";
import { CloseCashSessionModal } from "./close-cash-session-modal";
import { SidebarRight } from "./pos-sidebar-right";
import { SandboxModeBanner } from "@/components/common/sandbox-mode-banner";
import {
  buildSellCartItem,
  BulkCartQuantityDialog,
} from "./bulk-cart-quantity-dialog";

export default function SellLayoutClient({
  children,
  currentEmployee,
  activeStore,
}: {
  children?: React.ReactNode;
  currentEmployee?: POSSessionEmployee | null;
  activeStore?: StoreData | null;
}) {
  // Local State
  const [openCloseCash, setOpenCloseCash] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [scanValue, setScanValue] = useState("");
  const lastScannedRef = useRef<string>("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [highlightItemId, setHighlightItemId] = useState<string | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const pendingFocusRef = useRef(false);
  const clearScanTimeoutRef = useRef<number | null>(null);
  const {
    clearEmployee,
    currentEmployee: sessionEmployee,
    hydrateEmployee,
    requiresPinLock,
  } = usePOSSession();
  const [openShortcuts, setOpenShortcuts] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [openFooterMenu, setOpenFooterMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pendingBulkSelection, setPendingBulkSelection] = useState<{
    product: SellableProduct;
    selectedPrice: number;
  } | null>(null);
  const router = useRouter();
  const { t } = useTranslation("app-sell");
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();

  const lang = useCurrentLocale(i18nConfig);

  // Store Hooks
  const {
    activeStore: storeActive,
    _hasHydrated,
    setActiveStoreLocal,
  } = useStore();
  const { environment, setEnvironment } = useActiveStoreEnvironment(
    storeActive?.id,
  );
  const storeAccess = useStoreAccess();
  const displayEmployee = sessionEmployee ?? currentEmployee ?? null;
  const isCashier = displayEmployee?.role === "cashier";
  const panelRoute = getRolePanelRoute(displayEmployee?.role);
  const canToggleFocusMode = Boolean(displayEmployee) && !isCashier;
  const {
    enabled: isFocusModeEnabled,
    isTogglingFocusMode,
    toggleFocusMode,
  } = useSellFocusMode({ canToggle: canToggleFocusMode });
  const isPanelNavigationLocked = isCashier && isFocusModeEnabled;
  const { selectedRegister, setRegister, sessionsByKey, setSession } =
    useCashRegisterStore();
  const { addItem, undoLastAction, canUndo } = useCartStore();
  const { searchProducts, scanProducts } = useProductSearch();
  const { allProducts, totalCount } = useProductsStore();
  const localSearchExamples = useMemo(() => {
    const examples = new Set<string>();

    const collectExamples = (products: typeof allProducts) => {
      for (const product of products) {
        if (
          !product.is_deleted &&
          product.is_sellable &&
          product.status === "active" &&
          product.name.trim()
        ) {
          examples.add(product.name.trim());
        }

        if (product.variant_children.length > 0) {
          collectExamples(product.variant_children);
        }
      }
    };

    collectExamples(allProducts);

    return Array.from(examples)
      .sort((a, b) => a.localeCompare(b, lang, { sensitivity: "base" }))
      .slice(0, 8);
  }, [allProducts, lang]);
  const [searchPlaceholderIndex, setSearchPlaceholderIndex] = useState(0);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);
  const syncProductsScope = useProductsStore((state) => state.syncScope);
  const { isOnline } = useOnlineStatus();
  const { getSales } = usePOSSales();
  const {
    status: cashSessionStatus,
    sessionId,
    refresh: refreshCashSession,
    isLoading: cashSessionLoading,
  } = usePOSCashSession(storeActive?.id, selectedRegister?.id, environment);

  const { data: registers, isLoading: loadingRegisters } = useCashRegisters(
    storeActive?.id,
  );

  useEffect(() => {
    if (!_hasHydrated || !storeActive?.id || !registers?.length) return;

    const selectedStillExists = selectedRegister
      ? registers.some((reg) => reg.id === selectedRegister.id)
      : false;

    if (selectedStillExists) return;

    const fallback = registers.find((reg) => reg.is_active) ?? registers[0];

    if (!fallback) return;

    setRegister({ id: fallback.id, name: fallback.name });
  }, [_hasHydrated, registers, selectedRegister, setRegister, storeActive?.id]);

  useEffect(() => {
    if (!storeActive?.id || !registers?.length) return;
    let cancelled = false;

    const syncRegisterStatuses = async () => {
      await Promise.all(
        registers.map(async (register) => {
          try {
            const data = await fetchPOSContextWithQueryClient(queryClient, {
              storeId: storeActive.id,
              cashRegisterId: register.id,
              environment,
            });
            if (cancelled || !data) return;

            const isOpen = data.sessionStatus === "SESSION_OPEN";
            setSession(
              storeActive.id,
              register.id,
              environment,
              isOpen ? "open" : "closed",
              data.sessionId ?? null,
              data.openedAt ?? null,
            );
          } catch {
            return;
          }
        }),
      );
    };

    syncRegisterStatuses();
    return () => {
      cancelled = true;
    };
  }, [environment, queryClient, storeActive?.id, registers, setSession]);

  useEffect(() => {
    if (activeStore && (!storeActive || storeActive.id !== activeStore.id)) {
      setActiveStoreLocal(activeStore);
    }
  }, [activeStore, storeActive, setActiveStoreLocal]);

  useEffect(() => {
    if (!sessionEmployee && currentEmployee) {
      hydrateEmployee({
        id: currentEmployee.id,
        store_id: currentEmployee.store_id,
        full_name: currentEmployee.full_name,
        role: currentEmployee.role,
        pin_hash: currentEmployee.pin_hash,
        is_active: true,
        is_fired: false,
        requieres_pin_cash_register:
          !!currentEmployee.requieres_pin_cash_register,
      });
    }
  }, [sessionEmployee, currentEmployee, hydrateEmployee]);

  const searchStoreHydrated = usePOSSearchStore.persist.hasHydrated();
  const isLoadingLayout = !_hasHydrated || !searchStoreHydrated || !storeActive;
  const sessionCache = useCashRegisterStore((state) => {
    if (!storeActive || !selectedRegister) return null;
    return (
      state.sessionsByKey[
        `${storeActive.id}:${selectedRegister.id}:${environment}`
      ] ?? null
    );
  });
  const cachedOpen = sessionCache?.status === "open";
  const cachedClosed = sessionCache?.status === "closed";
  const isSessionOpen = cachedOpen || cashSessionStatus === "open";
  const isSessionClosed = cachedClosed || cashSessionStatus === "closed";
  const badgeState = isSessionOpen
    ? "open"
    : isSessionClosed
      ? "closed"
      : cashSessionLoading || cashSessionStatus === "unknown"
        ? "verifying"
        : cashSessionStatus;
  const salesList = selectedRegister
    ? getSales(selectedRegister.id, sessionId ?? undefined)
    : [];
  const pendingSalesCount = salesList.filter(
    (sale) => sale.status === "pending" || sale.status === "failed",
  ).length;
  const themeMode = (theme ?? "system") as "light" | "dark" | "system";

  const handleEnvironmentChange = async (
    nextEnvironment: "sandbox" | "production",
  ) => {
    if (!storeActive?.id || nextEnvironment === environment) return;
    if (nextEnvironment === "production" && !storeAccess.canSwitchToProduction) {
      return;
    }

    setEnvironment(nextEnvironment);
    await invalidateStoreBusinessOverviewQuery(queryClient, storeActive.id);
  };

  // Estado de session se maneja en useCashRegisterStore dentro del hook de cash session.

  const {
    isSearching,
    searchMode,
    syncScope: syncSearchScope,
    setSearchQuery,
    setIsSearching,
    setSearchResults,
    setIsRemotePending,
    setSearchMode: setSearchModeStore,
  } = usePOSSearchStore();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform));
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    onFullscreenChange();

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (clearScanTimeoutRef.current) {
        window.clearTimeout(clearScanTimeoutRef.current);
      }
    };
  }, []);
  useEffect(() => {
    setSearchPlaceholderIndex(0);
  }, [localSearchExamples]);

  useEffect(() => {
    if (localSearchExamples.length <= 1) return;

    const intervalId = window.setInterval(() => {
      setSearchPlaceholderIndex((current) =>
        current + 1 >= localSearchExamples.length ? 0 : current + 1,
      );
    }, 3500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [localSearchExamples]);


  useEffect(() => {
    if (!pendingFocusRef.current) return;
    if (isSearching || !cachedOpen || searchMode !== "scan") return;
    pendingFocusRef.current = false;
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [isSearching, cachedOpen, searchMode]);

  useEffect(() => {
    if (!storeActive?.id || !_hasHydrated) return;
    syncProductsScope(storeActive.id);
    syncSearchScope(storeActive.id);
    setSearchQuery("");
    setSearchResults([]);
    setIsRemotePending(false);
    void fetchProducts(true);
  }, [
    environment,
    fetchProducts,
    syncProductsScope,
    setIsRemotePending,
    setSearchQuery,
    setSearchResults,
    syncSearchScope,
    storeActive?.id,
    _hasHydrated,
  ]);

  useKeyboardShortcuts([
    (event) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === "f") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    },
    (event) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setSearchModeStore("scan");
        inputRef.current?.focus();
      }
    },
    (event) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === "s") {
        event.preventDefault();
        setSearchModeStore("search");
        inputRef.current?.focus();
      }
    },
    (event, isEditable) => {
      if (event.key === "Escape" && !isEditable) {
        clearSearch();
      }
    },
    (event) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === "z") {
        if (!cachedOpen || !selectedRegister) return;
        if (!canUndo(selectedRegister.id)) return;
        event.preventDefault();
        undoLastAction(selectedRegister.id);
      }
    },
    (event, isEditable) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key === "/") {
        event.preventDefault();
        if (!isEditable) setOpenShortcuts(true);
      }
    },
  ]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const value = searchValue.replace(/^\s+|\s+$/g, "");
    if (!value || !selectedRegister || !isSessionOpen) return;

    setIsSearching(true);
    setSearchQuery(value);
    const localResults = searchProducts(value, (remoteResults) => {
      setIsRemotePending(false);
      setSearchResults(remoteResults);
    });
    setSearchResults(localResults);
    setIsRemotePending(localResults.length === 0);
    setIsSearching(false);
  };

  const handleScan = (value: string) => {
    if (!value || !selectedRegister || !isSessionOpen) return;
    if (lastScannedRef.current === value) {
      setScanValue("");
      lastScannedRef.current = "";
      return;
    }
    lastScannedRef.current = value;

    if (clearScanTimeoutRef.current) {
      window.clearTimeout(clearScanTimeoutRef.current);
      clearScanTimeoutRef.current = null;
    }

    setIsSearching(true);

    const handleScanResults = (
      results: SellableProduct[],
      fromRemote: boolean,
    ) => {
      if (lastScannedRef.current !== value) return;
      const sortedResults = results.slice().sort((a, b) => {
        const aStock = a.on_hand ?? 0;
        const bStock = b.on_hand ?? 0;
        if (aStock !== bStock) return bStock - aStock;

        return a.name.localeCompare(b.name, lang, { sensitivity: "base" });
      });

      if (sortedResults.length === 1) {
        const product = sortedResults[0];
        if (product.product_kind === "bulk") {
          setPendingBulkSelection({
            product,
            selectedPrice: product.price,
          });
        } else {
          addItem(
            selectedRegister.id,
            buildSellCartItem(product, product.price),
          );
        }
        setSearchResults([]);
        setSearchQuery("");
        setSearchValue("");
        clearScanTimeoutRef.current = window.setTimeout(() => {
          setScanValue("");
        }, 100);
        lastScannedRef.current = "";
        setHighlightItemId(product.sellable_key);
        window.setTimeout(() => setHighlightItemId(null), 700);
        pendingFocusRef.current = true;
        setIsSearching(false);
        return;
      }

      if (sortedResults.length > 1) {
        setSearchResults(sortedResults);
        setSearchQuery(value);
        setSearchValue("");
        setScanValue(value);
        lastScannedRef.current = "";
        pendingFocusRef.current = true;
        setIsSearching(false);
        return;
      }

      if (fromRemote) {
        setSearchQuery(value);
        setSearchResults([]);
        toast.error(t("layout.messages.productNotFound"));
        clearScanTimeoutRef.current = window.setTimeout(() => {
          setScanValue("");
        }, 300);
        lastScannedRef.current = "";
        pendingFocusRef.current = true;
        setIsSearching(false);
      }
    };

    const localResults = scanProducts(value, (remoteResults) => {
      setIsRemotePending(false);
      handleScanResults(remoteResults, true);
    });
    handleScanResults(localResults, false);
    if (localResults.length === 0) {
      setSearchQuery(value);
      setSearchResults([]);
      setIsRemotePending(true);
    }
    setIsSearching(false);
    pendingFocusRef.current = true;
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setSearchValue("");
    setScanValue("");
    lastScannedRef.current = "";
    pendingFocusRef.current = true;
    setIsRemotePending(false);
  };

  const toggleFullscreen = async () => {
    if (typeof document === "undefined") return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      await document.documentElement.requestFullscreen();
    } catch {
      toast.error(t("layout.messages.fullscreenError"));
    }
  };

  return (
    <SidebarProvider
      style={{ "--sidebar-width": "450px" } as React.CSSProperties}
      open={false}
    >
      <SidebarInset className="flex flex-col h-dvh overflow-hidden">
        <div className="sticky top-0 z-30 bg-background">
          <SandboxModeBanner showLink={false} />
          {/* TOP BAR: Stores & Employee */}
          <div className="h-14 gap-1 flex justify-between items-center p-3">
            <div className="flex items-center gap-0.5">
              <div className="flex">
                <Image
                  src="/logo-light.svg"
                  alt="Logo"
                  width={33}
                  height={33}
                  className="invert dark:invert-0"
                />
              </div>
              <span>
                <IconSlash className="size-5! text-muted-foreground/20" />
              </span>

              {hasMounted ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="lg"
                      variant="ghost"
                      className="w-fit p-1! flex items-center gap-3 text-left"
                      disabled={isLoadingLayout}
                    >
                      {isLoadingLayout ? (
                        <Skeleton className="size-8 rounded-md" />
                      ) : (
                        <div
                          className={cn(
                            "text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md shrink-0 overflow-hidden",
                            !storeActive?.logo_url &&
                              (bgGradient[
                                storeActive?.name?.[0].toLowerCase()
                              ] ??
                                bgGradient.default),
                          )}
                        >
                          {storeActive?.logo_url ? (
                            <Image
                              src={storeActive.logo_url}
                              alt="Logo"
                              width={32}
                              height={32}
                              unoptimized={shouldBypassNextImageOptimization(
                                storeActive.logo_url,
                              )}
                              className="size-full object-cover"
                            />
                          ) : null}
                        </div>
                      )}
                      <div className="flex-1 min-w-25">
                        {isLoadingLayout ? (
                          <div className="space-y-1">
                            <Skeleton className="h-3 w-20" />
                            <Skeleton className="h-2 w-16" />
                          </div>
                        ) : (
                          <>
                            <div className="text-sm truncate max-w-30">
                              {storeActive?.name}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">
                              {selectedRegister?.name ?? t("layout.noRegister")}
                            </div>
                          </>
                        )}
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className="w-64 rounded-lg"
                    align="start"
                    sideOffset={10}
                  >
                    <DropdownMenuLabel className="text-xs text-muted-foreground">
                      {t("layout.registers")}
                    </DropdownMenuLabel>
                    {loadingRegisters ? (
                      <div className="p-2 space-y-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                      </div>
                    ) : (
                      registers?.map((reg) =>
                        (() => {
                          const status =
                            storeActive?.id &&
                            sessionsByKey[
                              `${storeActive.id}:${reg.id}:${environment}`
                            ]?.status;
                          const sessionLabel =
                            status === "open"
                              ? t("layout.sessionStatus.open")
                              : status === "closed"
                                ? t("layout.sessionStatus.closed")
                                : t("layout.sessionStatus.verifying");

                          return (
                            <DropdownMenuItem
                              key={reg.id}
                              className="gap-2 p-2 cursor-pointer"
                              onClick={() => {
                                setRegister({ id: reg.id, name: reg.name });
                                setTimeout(() => refreshCashSession(), 0);
                              }}
                            >
                              <IconCashRegister
                                className={cn(
                                  "size-4!",
                                  selectedRegister?.id === reg.id
                                    ? "text-primary"
                                    : "text-muted-foreground",
                                )}
                              />
                              <div className="min-w-0">
                                <div
                                  className={cn(
                                    "truncate",
                                    selectedRegister?.id === reg.id
                                      ? "text-primary"
                                      : "text-muted-foreground",
                                  )}
                                >
                                  {reg.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {sessionLabel}
                                </div>
                              </div>
                            </DropdownMenuItem>
                          );
                        })(),
                      )
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  size="lg"
                  variant="ghost"
                  className="w-fit p-1! flex items-center gap-3 text-left"
                  disabled
                >
                  <Skeleton className="size-8 rounded-md" />
                  <div className="space-y-1">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-2 w-16" />
                  </div>
                </Button>
              )}
            </div>

            {cachedOpen && (
              <Button
                size="lg"
                variant="ghost"
                className="w-fit p-1 h-10! flex text-left gap-2"
                onClick={() => setOpenCloseCash(true)}
                disabled={cashSessionLoading}
              >
                <div className="flex-1 text-right max-md:hidden">
                  <div className="text-sm font-medium">
                    {t("layout.closeRegister")}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {displayEmployee?.full_name} • {displayEmployee?.role}
                  </div>
                </div>
                <div className="flex w-9 h-9 items-center justify-center">
                  <IconX className="size-4" />
                </div>
              </Button>
            )}
          </div>

          {/* SEARCH BAR: Input for Barcode/Text */}
          <div className="h-18 gap-4 flex justify-between border-b items-center pt-1 p-4">
            <form
              onSubmit={(e) => {
                if (searchMode === "search") handleSearch(e);
                else e.preventDefault();
              }}
              className="flex-1"
            >
              <InputGroup className="h-10! bg-card has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot=input-group-control]:focus-visible]:ring-0 shadow-none">
                <InputGroupInput
                  className="h-10! focus:ring-0!"
                  ref={inputRef}
                  autoFocus
                  value={searchMode === "scan" ? scanValue : searchValue}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (searchMode === "scan") {
                      const cleaned = next.replace(/^\s+|\s+$/g, "");
                      setScanValue(cleaned);
                      if (!cleaned) {
                        clearSearch();
                        return;
                      }
                      const digitsOnly = cleaned.replace(/\D/g, "");
                      if (digitsOnly.length >= 5) {
                        handleScan(digitsOnly);
                      }
                      return;
                    }

                    setSearchValue(next);
                    if (!next.trim()) {
                      clearSearch();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      searchMode === "search" &&
                      searchValue.trim()
                    ) {
                      handleSearch(e);
                    }
                  }}
                  placeholder={
                    searchMode === "search"
                      ? localSearchExamples[searchPlaceholderIndex]
                        ? t("layout.searchPlaceholderExample", {
                            product: localSearchExamples[searchPlaceholderIndex],
                          })
                        : t("layout.searchPlaceholder")
                      : t("layout.scanPlaceholder")
                  }
                  disabled={isSearching || !cachedOpen}
                />

                <InputGroupAddon
                  className={cn("cursor-pointer", !cachedOpen && "opacity-50")}
                  onClick={() => {
                    if (!cachedOpen) return;
                    setSearchModeStore(
                      searchMode === "search" ? "scan" : "search",
                    );
                    window.setTimeout(() => inputRef.current?.focus(), 0);
                  }}
                >
                  {searchMode === "search" ? (
                    <IconSearch className="size-4" />
                  ) : (
                    <IconBarcode className="size-4" />
                  )}
                </InputGroupAddon>

                {searchMode === "search" && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      onClick={() => searchValue.trim() && handleSearch()}
                      disabled={!cachedOpen}
                    >
                      {t("actions.search")}
                    </InputGroupButton>
                  </InputGroupAddon>
                )}

                {searchMode === "scan" && scanValue.trim() && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      onClick={clearSearch}
                      disabled={!cachedOpen}
                    >
                      {t("actions.clear")}
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            </form>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{children}</div>

        <div className="h-16 flex items-center justify-between border-t border-border/50 px-4 bg-background">
          <div className="flex items-center gap-2">
            <DropdownMenu
              modal={false}
              open={openFooterMenu}
              onOpenChange={setOpenFooterMenu}
            >
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon-lg"
                  variant="ghost"
                  className="text-muted-foreground"
                  aria-label={t("layout.aria.options")}
                >
                  <IconDots className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem
                  onSelect={(event) => {
                    event.preventDefault();
                    setOpenFooterMenu(false);
                    setOpenShortcuts(true);
                  }}
                >
                  <IconKeyboard className="size-4 mr-2" />
                  {t("layout.shortcuts.open")}
                </DropdownMenuItem>

                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <IconPalette className="size-4 mr-2" />
                    {t("layout.menu.theme")}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuLabel>
                        {t("layout.menu.theme")}
                      </DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={themeMode}
                        onValueChange={(value) => {
                          setTheme(value);
                        }}
                      >
                        <DropdownMenuRadioItem value="light">
                          <IconSun className="size-4" />
                          {t("layout.theme.light")}
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="dark">
                          <IconMoon className="size-4" />
                          {t("layout.theme.dark")}
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="system">
                          <IconDeviceDesktop className="size-4" />
                          {t("layout.theme.system")}
                        </DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>

                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <IconSettings className="size-4 mr-2" />
                    {t("layout.menu.environment")}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuLabel>
                        {t("layout.menu.environment")}
                      </DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={environment}
                        onValueChange={(value) => {
                          void handleEnvironmentChange(
                            value as "sandbox" | "production",
                          );
                        }}
                      >
                        <DropdownMenuRadioItem value="sandbox">
                          <IconFlask className="size-4" />
                          {t("layout.environment.sandbox")}
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem
                          value="production"
                          disabled={!storeAccess.canSwitchToProduction}
                        >
                          <IconBuildingStore className="size-4" />
                          {t("layout.environment.production")}
                        </DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                      {!storeAccess.canSwitchToProduction ? (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            {t("layout.environment.productionLocked")}
                          </DropdownMenuLabel>
                        </>
                      ) : null}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>

                {isPanelNavigationLocked ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="block">
                        <DropdownMenuItem
                          disabled
                          onSelect={(event) => {
                            event.preventDefault();
                          }}
                        >
                          <IconChevronLeft className="size-4 mr-2" />
                          {t("layout.backToPanel")}
                        </DropdownMenuItem>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="right" sideOffset={8}>
                      {t("layout.focusMode.disableToExit")}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      setOpenFooterMenu(false);
                      router.push(`/${lang}${panelRoute}`);
                    }}
                  >
                    <IconChevronLeft className="size-4 mr-2" />
                    {t("layout.backToPanel")}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {requiresPinLock && (
              <>
                <Button
                  size="icon-lg"
                  variant="ghost"
                  className="text-muted-foreground"
                  aria-label={t("layout.aria.changeEmployee")}
                  onClick={() => {
                    clearEmployee();
                    router.refresh();
                  }}
                >
                  <IconDialpad className="size-4" />
                </Button>

                <div className="mx-1 h-6 w-px bg-border/60" />

                {displayEmployee &&
                  (isCashier ? (
                    <Button
                      size="icon-lg"
                      variant="ghost"
                      className={cn(
                        "text-muted-foreground",
                        isFocusModeEnabled && "text-foreground",
                      )}
                      aria-label={t("layout.aria.focusModeCashier")}
                      disabled
                    >
                      {isFocusModeEnabled ? (
                        <IconLock className="size-4" />
                      ) : (
                        <IconLockOpen className="size-4" />
                      )}
                    </Button>
                  ) : (
                    <Button
                      size="icon-lg"
                      variant={isFocusModeEnabled ? "secondary" : "ghost"}
                      className={cn(
                        "text-muted-foreground",
                        isFocusModeEnabled && "text-foreground",
                      )}
                      aria-label={t("layout.aria.toggleFocusMode")}
                      onClick={toggleFocusMode}
                      disabled={isTogglingFocusMode}
                    >
                      {isFocusModeEnabled ? (
                        <IconLock className="size-4" />
                      ) : (
                        <IconLockOpen className="size-4" />
                      )}
                    </Button>
                  ))}
              </>
            )}
            <Button
              size="icon-lg"
              variant="ghost"
              className="text-muted-foreground"
              aria-label={
                isFullscreen
                  ? t("layout.aria.exitFullscreen")
                  : t("layout.aria.enterFullscreen")
              }
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <IconMinimize className="size-4" />
              ) : (
                <IconMaximize className="size-4" />
              )}
            </Button>
          </div>
          <div className="flex items-center gap-2 rounded-md border-border/60 bg-muted/10 px-2 py-1">
            {badgeState !== "closed" && (
              <Badge
                className={cn(
                  "cursor-default",
                  badgeState === "verifying" &&
                    "bg-muted text-muted-foreground",
                  badgeState === "open" && "bg-emerald-500/10 text-emerald-700",
                )}
              >
                {badgeState === "verifying"
                  ? t("layout.badges.verifyingSession")
                  : t("layout.badges.registerOpen")}
              </Badge>
            )}
            {hasMounted ? (
              <Popover>
                <PopoverTrigger asChild>
                  <Badge
                    className={cn(
                      "cursor-pointer",
                      isOnline
                        ? "bg-sky-500/10 text-sky-700 hover:bg-sky-500/20"
                        : "bg-orange-500/10 text-orange-700 hover:bg-orange-500/20",
                    )}
                  >
                    {isOnline
                      ? t("layout.badges.salesActive")
                      : t("layout.badges.offlineSales")}
                  </Badge>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-3 text-sm">
                  {isOnline ? (
                    <>
                      <div className="mt-1 text-sm font-medium">
                        {t("layout.popover.online.title")}
                      </div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        {t("layout.popover.online.description")}
                      </div>
                      {pendingSalesCount > 0 && (
                        <div className="mt-2 text-xs text-amber-700">
                          {t("layout.popover.pendingToSync")}{" "}
                          <span className="font-medium">
                            {pendingSalesCount.toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="mt-3 text-xs text-muted-foreground">
                        {t("layout.popover.syncedProducts")}{" "}
                        <span className="font-medium text-foreground">
                          {allProducts.length.toLocaleString()}
                        </span>
                        {totalCount > 0 && (
                          <>
                            {" "}
                            /{" "}
                            <span className="font-medium text-foreground">
                              {totalCount.toLocaleString()}
                            </span>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mt-1 text-sm font-medium">
                        {t("layout.popover.offline.title")}
                      </div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        {t("layout.popover.offline.description")}
                      </div>
                      {pendingSalesCount > 0 && (
                        <div className="mt-2 text-xs text-amber-700">
                          {t("layout.popover.pendingToSync")}{" "}
                          <span className="font-medium">
                            {pendingSalesCount.toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="mt-3 text-xs text-muted-foreground">
                        {t("layout.popover.synced")}{" "}
                        <span className="font-medium text-foreground">
                          {allProducts.length.toLocaleString()}
                        </span>
                        {totalCount > 0 && (
                          <>
                            {" "}
                            /{" "}
                            <span className="font-medium text-foreground">
                              {totalCount.toLocaleString()}
                            </span>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </PopoverContent>
              </Popover>
            ) : (
              <Badge
                className={cn(
                  isOnline
                    ? "bg-sky-500/10 text-sky-700"
                    : "bg-orange-500/10 text-orange-700",
                )}
              >
                {isOnline
                  ? t("layout.badges.salesActive")
                  : t("layout.badges.offlineSales")}
              </Badge>
            )}
          </div>
        </div>

        <Dialog open={openShortcuts} onOpenChange={setOpenShortcuts}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t("layout.shortcuts.title")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span>{t("layout.shortcuts.focusSearch")}</span>
                <KbdGroup>
                  <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                  <span>+</span>
                  <Kbd>F</Kbd>
                </KbdGroup>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("layout.shortcuts.scanMode")}</span>
                <KbdGroup>
                  <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                  <span>+</span>
                  <Kbd>B</Kbd>
                </KbdGroup>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("layout.shortcuts.searchMode")}</span>
                <KbdGroup>
                  <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                  <span>+</span>
                  <Kbd>S</Kbd>
                </KbdGroup>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("layout.shortcuts.clearSearch")}</span>
                <KbdGroup>
                  <Kbd>Esc</Kbd>
                </KbdGroup>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("layout.shortcuts.undoLastAction")}</span>
                <KbdGroup>
                  <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                  <span>+</span>
                  <Kbd>Z</Kbd>
                </KbdGroup>
              </div>
              {cachedOpen && (
                <div className="flex items-center justify-between">
                  <span>{t("layout.shortcuts.openHistory")}</span>
                  <KbdGroup>
                    <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                    <span>+</span>
                    <Kbd>H</Kbd>
                  </KbdGroup>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span>{t("layout.shortcuts.viewShortcuts")}</span>
                <KbdGroup>
                  <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                  <span>+</span>
                  <Kbd>/</Kbd>
                </KbdGroup>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("layout.shortcuts.charge")}</span>
                <KbdGroup>
                  <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                  <span>+</span>
                  <Kbd>Enter</Kbd>
                </KbdGroup>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </SidebarInset>

      <SidebarRight
        highlightId={highlightItemId}
        sessionId={sessionId}
        canViewHistory={cachedOpen}
        canSell={cachedOpen}
        onSaleComplete={() => {
          setSearchValue("");
          setScanValue("");
          setIsSearching(false);
          setSearchQuery("");
          setSearchResults([]);
        }}
      />

      <BulkCartQuantityDialog
        open={pendingBulkSelection !== null}
        product={pendingBulkSelection?.product ?? null}
        selectedPrice={pendingBulkSelection?.selectedPrice ?? null}
        storeCountry={storeActive?.country ?? "CO"}
        onOpenChange={(open) => {
          if (!open) setPendingBulkSelection(null);
        }}
        onConfirm={({ product, selectedPrice, quantity }) => {
          if (!selectedRegister) return;
          addItem(
            selectedRegister.id,
            buildSellCartItem(product, selectedPrice, quantity),
          );
          setPendingBulkSelection(null);
          setHighlightItemId(product.sellable_key ?? null);
          window.setTimeout(() => setHighlightItemId(null), 700);
        }}
      />

      {storeActive && selectedRegister && (
        <CloseCashSessionModal
          open={openCloseCash}
          onOpenChange={setOpenCloseCash}
          storeId={storeActive.id}
          cashRegisterId={selectedRegister.id}
          sessionId={sessionId ?? null}
          requirePin={currentEmployee?.requieres_pin_cash_register!}
          onClosed={refreshCashSession}
        />
      )}
    </SidebarProvider>
  );
}
