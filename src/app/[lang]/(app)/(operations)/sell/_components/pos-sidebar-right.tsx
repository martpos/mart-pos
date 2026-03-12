"use client";
import { useCartStore, type CartItem } from "@/hooks/pos/use-cart-checkout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useCashRegisterStore } from "@/hooks/pos/use-cash-register-store";
import {
  IconHistory,
  IconMinus,
  IconPlus,
  IconTag,
  IconTrash,
  IconPencil,
  IconCash,
  IconCreditCard,
  IconPrinter,
  IconFileInvoice,
  IconFileTypePdf,
  IconMail,
  IconArrowsLeftRight,
  IconArrowBackUp,
  IconSearch,
  IconUserPlus,
  IconUserX,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { sendInvoiceByEmailAction } from "@/actions/fiscal/send-invoice-email";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePOSSales, buildLocalSale } from "@/hooks/pos/use-pos-sales";
import { useStore } from "@/hooks/pos/use-stores";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { downloadSalePdf } from "@/lib/pos/sale-pdf";
import { toast } from "sonner";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { usePOSSalesHistory } from "@/hooks/pos/use-pos-sales-history";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { updateSaleStatusSecureAction } from "@/actions/sales";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CurrencyField } from "@/components/pos/currency-field";
import { usePOSSalePreferences } from "@/hooks/pos/use-pos-sale-preferences";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { usePOSCashSession } from "@/hooks/pos/use-pos-cash-session";
import { useCustomers } from "@/hooks/pos/use-customers";
import { Customer } from "@/types/customer";
import { CustomerFormSheet } from "@/components/pos/customers/customer-form-sheet";
import { OpenCashSessionModal } from "./open-cash-session-modal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { maskEmail, maskPhone } from "@/lib/pos/customer-mask";
import { PageTitle, SectionTitle, Text } from "@/components/typography";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { getStoreFiscalProfileAction } from "@/actions/store/set-store-fiscal-data";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { useBillingUsageStore } from "@/hooks/use-billing-usage-store";

const EMPTY_CART_ITEMS: CartItem[] = [];

export function SidebarRight({
  highlightId,
  sessionId,
  canViewHistory,
  onSaleComplete,
  canSell,
}: {
  highlightId?: string | null;
  sessionId?: string | null;
  canViewHistory?: boolean;
  canSell?: boolean;
  onSaleComplete?: () => void;
}) {
  const formatSalePaymentMethod = (value: "cash" | "card" | "transfer") => {
    if (value === "cash") return "Efectivo";
    if (value === "transfer") return "Transferencia";
    return "Tarjeta";
  };

  const paymentId = useId();
  const receiptId = useId();
  const knownCartIdsRef = useRef<Set<string>>(new Set());
  const cartIdsReadyRef = useRef(false);
  const queryClient = useQueryClient();
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);
  const { selectedRegister } = useCashRegisterStore();
  const {
    removeItem,
    updateQuantity,
    updatePrice,
    subtotal,
    tax,
    total,
    clearCart,
    undoLastAction,
    canUndo,
    resetUndo,
  } = useCartStore();
  const { activeStore } = useStore();
  const { addSale, syncSale, syncPending } = usePOSSales();
  const { getSession } = useCashRegisterStore();
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState("1");
  const [editPrice, setEditPrice] = useState("0");
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineQty, setInlineQty] = useState("1");
  const [openSaleModal, setOpenSaleModal] = useState(false);
  const [openSaleSummary, setOpenSaleSummary] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [summaryCountdown, setSummaryCountdown] = useState(15);
  const [saleSummary, setSaleSummary] = useState<{
    total: number;
    change: number;
    method: "cash" | "card";
    items: number;
    invoiceId: number;
    moneyReceived: number;
    receiptType: "ticket" | "pdf";
    issueElectronicInvoice: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openSaleSummary) return;
    const id = window.setInterval(() => {
      setSummaryCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setOpenSaleSummary(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [openSaleSummary]);
  const {
    method,
    receiptType,
    issueElectronicInvoice,
    setMethod,
    setReceiptType,
    setIssueElectronicInvoice,
  } = usePOSSalePreferences();
  const [received, setReceived] = useState<number | null>(null);
  const [openHistory, setOpenHistory] = useState(false);
  const [invoiceFilter, setInvoiceFilter] = useState("");
  const { currentEmployee } = usePOSSession();
  const monthlySalesLimit = usePlanLimit("sales_per_month");
  const customerLimit = usePlanLimit("customers");
  const [activeTab, setActiveTab] = useState("checkout");
  const [openCustomerSheet, setOpenCustomerSheet] = useState(false);
  const [openCashModal, setOpenCashModal] = useState(false);
  const [receiptUiType, setReceiptUiType] = useState<
    "ticket" | "pdf" | "email"
  >("ticket");
  const [paymentUiMethod, setPaymentUiMethod] = useState<
    "cash" | "card" | "transfer"
  >("cash");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const previousTotalItemsRef = useRef(0);
  const [openDetails, setOpenDetails] = useState(false);
  const [detailsSale, setDetailsSale] = useState<any | null>(null);
  const [statusAction, setStatusAction] = useState<
    "canceled" | "returned" | null
  >(null);
  const [pinValue, setPinValue] = useState("");
  const {
    sales: mergedSales,
    isLoading: loadingRemote,
    refetch: refetchSales,
  } = usePOSSalesHistory({
    cashRegisterId: selectedRegister?.id ?? null,
    cashSessionId: sessionId ?? null,
    invoiceFilter,
    enabled: openHistory,
  });
  const { data: customers = [], isLoading: customersLoading } = useCustomers({
    storeId: activeStore?.id,
    actorEmployeeId: currentEmployee?.id,
    search: customerSearch,
    isActive: true,
    limit: 50,
    offset: 0,
    enabled: !!activeStore?.id && !!currentEmployee?.id,
  });

  const MAX_QTY = 999;
  const isQtyInvalid = (value: string) => {
    const qty = Number(value);
    return !Number.isFinite(qty) || qty <= 0 || qty > MAX_QTY;
  };
  const overstocked = (item: (typeof cartItems)[number]) =>
    item.quantity > item.on_hand;

  const selectedRegisterId = selectedRegister?.id;
  const activeStoreId = activeStore?.id;
  const cartKey = selectedRegisterId
    ? `${activeStoreId ?? "global"}:${selectedRegisterId}`
    : null;
  const cartItems = useCartStore((state) =>
    cartKey
      ? (state.items[cartKey] ??
        state.items[selectedRegisterId as string] ??
        EMPTY_CART_ITEMS)
      : EMPTY_CART_ITEMS,
  );
  const subtotalValue = selectedRegister ? subtotal(selectedRegister.id) : 0;
  const taxValue = selectedRegister ? tax(selectedRegister.id) : 0;
  const totalValue = selectedRegister ? total(selectedRegister.id) : 0;
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const storeCountry = (activeStore as any)?.country ?? "US";
  const currencySymbol = POS_COUNTRY_CONFIG[storeCountry]?.symbol ?? "$";
  const lang = useCurrentLocale(i18nConfig) ?? "es";
  const resolvedSessionId =
    activeStore && selectedRegister
      ? (getSession(activeStore.id, selectedRegister.id)?.sessionId ??
        sessionId)
      : (sessionId ?? null);
  const { status: cashStatus, refresh: refreshCashSession } = usePOSCashSession(
    activeStore?.id,
    selectedRegister?.id,
  );
  const fiscalProfileQuery = useQuery({
    queryKey: ["store-fiscal-profile-sell", activeStore?.id],
    queryFn: async () => {
      if (!activeStore?.id) return null;
      const { data, error } = await getStoreFiscalProfileAction(activeStore.id);
      if (error) throw error;
      return data;
    },
    enabled: Boolean(activeStore?.id),
    staleTime: 15_000,
  });
  const hasFiscalCompanyProfile = Boolean(
    fiscalProfileQuery.data?.exists === true &&
    String(fiscalProfileQuery.data?.legal_name || "").trim() &&
    String(fiscalProfileQuery.data?.nit || "").trim() &&
    String(fiscalProfileQuery.data?.email || "").trim() &&
    String(fiscalProfileQuery.data?.address || "").trim() &&
    fiscalProfileQuery.data?.municipality_id,
  );
  const isCashClosed = cashStatus === "closed";
  const customerPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).customers;
  const canViewCustomers = customerPermissions.view;
  const canCreateCustomer = customerPermissions.create;
  const canViewFullCustomerPII = customerPermissions.viewFullPII;
  const canUndoAction = selectedRegister ? canUndo(selectedRegister.id) : false;
  const isMonthlySalesLimitReached =
    monthlySalesLimit.hasLimit && monthlySalesLimit.reached;
  const isCustomersLimitReached = customerLimit.hasLimit && customerLimit.reached;
  const monthlySalesResetDateLabel = useMemo(() => {
    const rawDate = usageData?.month_end;
    if (!rawDate) return null;
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return null;
    return new Intl.DateTimeFormat("es-CO", {
      dateStyle: "long",
    }).format(parsed);
  }, [usageData?.month_end]);

  const showMonthlySalesLimitToast = () => {
    if (!isMonthlySalesLimitReached) return;
    const resetText = monthlySalesResetDateLabel
      ? ` Este límite se reinicia el ${monthlySalesResetDateLabel}.`
      : " Este límite se reinicia al iniciar el próximo ciclo mensual.";
    toast.warning(
      `Has superado tu límite de ventas mensuales con tu plan (${monthlySalesLimit.used} de ${monthlySalesLimit.limit}). No podrás realizar nuevas ventas.${resetText}`,
    );
  };
  const showCustomersLimitToast = () => {
    if (!isCustomersLimitReached) return;
    toast.error(
      `Límite de clientes alcanzado (${customerLimit.used} de ${customerLimit.limit}).`,
    );
  };
  const enteringItemIds = useMemo(() => {
    if (!cartIdsReadyRef.current) return new Set<string>();

    const entering = new Set<string>();
    cartItems.forEach((item) => {
      if (!knownCartIdsRef.current.has(item.id)) {
        entering.add(item.id);
      }
    });
    return entering;
  }, [cartItems]);

  useEffect(() => {
    if (selectedRegister) {
      syncPending(selectedRegister.id);
    }
  }, [selectedRegister, syncPending]);

  useEffect(() => {
    knownCartIdsRef.current = new Set(cartItems.map((item) => item.id));
    cartIdsReadyRef.current = true;
  }, [cartItems]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform));
  }, []);

  useKeyboardShortcuts([
    (event, isEditable) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === "h" && canViewHistory) {
        event.preventDefault();
        if (!isEditable) setOpenHistory(true);
      }
    },
    (event, isEditable) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key === "Enter" && canSell) {
        event.preventDefault();
        if (isEditable) return;
        if (isMonthlySalesLimitReached) {
          showMonthlySalesLimitToast();
          return;
        }
        setOpenSaleModal(true);
      }
    },
  ]);

  useEffect(() => {
    if (!canViewCustomers && activeTab === "customers") {
      setActiveTab("checkout");
    }
  }, [activeTab, canViewCustomers]);

  useEffect(() => {
    const previousTotal = previousTotalItemsRef.current;
    const hasNewItem = totalItems > previousTotal;
    if (activeTab === "customers" && hasNewItem) {
      setActiveTab("checkout");
    }
    previousTotalItemsRef.current = totalItems;
  }, [activeTab, totalItems]);

  useEffect(() => {
    if (!selectedRegister) return;
    if (!canSell) {
      resetUndo(selectedRegister.id);
    }
  }, [canSell, resetUndo, selectedRegister]);

  useEffect(() => {
    if (!selectedRegister) return;
    resetUndo(selectedRegister.id);
  }, [resetUndo, selectedRegister]);

  useEffect(() => {
    if (!hasFiscalCompanyProfile && issueElectronicInvoice) {
      setIssueElectronicInvoice(false);
    }
  }, [
    hasFiscalCompanyProfile,
    issueElectronicInvoice,
    setIssueElectronicInvoice,
  ]);

  useEffect(() => {
    if (!selectedCustomer && issueElectronicInvoice) {
      setIssueElectronicInvoice(false);
    }
  }, [selectedCustomer, issueElectronicInvoice, setIssueElectronicInvoice]);

  useEffect(() => {
    if (method === "cash") {
      setPaymentUiMethod("cash");
      return;
    }
    setPaymentUiMethod((prev) => (prev === "cash" ? "card" : prev));
  }, [method]);

  useEffect(() => {
    setReceiptUiType((prev) => (prev === "email" ? "email" : receiptType));
  }, [receiptType]);

  useEffect(() => {
    if (!selectedCustomer?.email && receiptUiType === "email") {
      setReceiptUiType(receiptType);
    }
  }, [selectedCustomer?.email, receiptType, receiptUiType]);

  const openEditModal = (item: (typeof cartItems)[number]) => {
    setEditingItemId(item.id);
    setEditQty(String(item.quantity));
    setEditPrice(String(item.price));
  };

  const applyQuantity = (itemId: string, value: number) => {
    if (!selectedRegister) return;
    const safe = Math.max(0, Math.min(MAX_QTY, value));
    updateQuantity(selectedRegister.id, itemId, safe);
  };

  const saveEdit = () => {
    if (!selectedRegister || !editingItemId) return;
    const qty = Number(editQty);
    const price = Number(editPrice);
    if (isQtyInvalid(editQty)) return;
    if (!Number.isFinite(price) || price < 0) return;
    updateQuantity(selectedRegister.id, editingItemId, qty);
    updatePrice(selectedRegister.id, editingItemId, price);
    setEditingItemId(null);
  };

  const generateInvoiceId = () => {
    const rand = Math.floor(Math.random() * 100);
    return Math.floor(Date.now() * 100 + rand);
  };

  const clearSelectedCustomer = () => {
    setSelectedCustomer(null);
  };

  const handleSelectCustomer = (customer: Customer) => {
    if (!customer.is_active) {
      toast.error("No puedes seleccionar un cliente inactivo");
      return;
    }
    setSelectedCustomer(customer);
    setActiveTab("checkout");
  };

  const handleConfirmSale = async () => {
    if (!selectedRegister || cartItems.length === 0 || !activeStore) return;
    if (!resolvedSessionId) {
      toast.error("Debes abrir la caja para cobrar");
      return;
    }
    if (method === "cash" && received === null) {
      toast.error("Ingresa el monto recibido");
      return;
    }
    const receivedValue = received ?? 0;
    if (method === "cash" && receivedValue < totalValue) {
      toast.error("Monto insuficiente");
      return;
    }
    if (selectedCustomer && !selectedCustomer.is_active) {
      toast.error("No puedes cobrar con un cliente inactivo");
      return;
    }
    if (issueElectronicInvoice && !selectedCustomer) {
      toast.error("Selecciona un cliente para emitir factura electrónica");
      setActiveTab("customers");
      return;
    }
    if (issueElectronicInvoice && !hasFiscalCompanyProfile) {
      toast.error("La tienda no tiene un perfil fiscal configurado");
      return;
    }
    if (issueElectronicInvoice && !selectedCustomer?.is_fiscal_complete) {
      toast.error("El cliente seleccionado no tiene perfil fiscal completo");
      setActiveTab("customers");
      return;
    }
    if (isMonthlySalesLimitReached) {
      showMonthlySalesLimitToast();
      return;
    }

    const moneyReceived =
      method === "cash" && received !== null ? received : totalValue;
    const changeAmount =
      method === "cash" ? Math.max(0, moneyReceived - totalValue) : 0;
    const isOffline =
      typeof navigator !== "undefined" ? !navigator.onLine : false;
    const saleDate = new Date().toISOString();
    const invoiceId = generateInvoiceId();

    const items = cartItems.map((item) => ({
      product_id: item.id,
      qty: item.quantity,
      unit_price: item.price,
      discount: 0,
      tax: item.price * (item.tax / 100) * item.quantity,
      name: item.name,
    }));

    const sale = buildLocalSale({
      storeId: activeStore.id,
      cashRegisterId: selectedRegister.id,
      sessionId: resolvedSessionId,
      invoiceId,
      employeeId: currentEmployee?.id ?? null,
      employeeName: currentEmployee?.full_name ?? null,
      customerId: selectedCustomer?.id ?? null,
      customerName: selectedCustomer?.full_name ?? null,
      method,
      receiptType,
      issueElectronicInvoice,
      items,
      moneyReceived,
      changeAmount,
      isOffline,
      saleDate,
    });

    addSale(sale);
    if (usageData) {
      setBillingUsage({
        ...usageData,
        usage: {
          ...usageData.usage,
          sales_per_month: usageData.usage.sales_per_month + 1,
        },
      });
    }

    if (receiptUiType === "pdf") {
      try {
        await downloadSalePdf({
          saleId: sale.id,
          invoiceId: sale.invoiceId ?? null,
          format: "a4",
          storeName: activeStore.name || "Venta",
          createdAt: sale.saleDate || new Date().toISOString(),
          method: sale.method ?? "cash",
          items: (sale.items || []).map((i) => ({
            name: i.name,
            qty: i.qty,
            price: i.unit_price,
            total: i.unit_price * i.qty,
          })),
          subtotal: sale.subtotal || 0,
          tax: sale.tax || 0,
          total: sale.total,
          currencySymbol,
        });
      } catch {
        toast.error("No se pudo generar el PDF");
      }
    }

    setSaleSummary({
      total: totalValue,
      change: changeAmount,
      method,
      items: totalItems,
      invoiceId,
      moneyReceived,
      receiptType,
      issueElectronicInvoice,
    });
    setSummaryCountdown(15);
    setOpenSaleSummary(true);
    clearCart(selectedRegister.id);
    setOpenSaleModal(false);
    setReceived(null);
    setSelectedCustomer(null);
    resetUndo(selectedRegister.id);

    if (receiptUiType === "email" && selectedCustomer?.email) {
      const customerEmail = selectedCustomer.email;
      const customerName = selectedCustomer.full_name;
      const paymentMethodLabel = formatSalePaymentMethod(paymentUiMethod);
      void (async () => {
        try {
          await sendInvoiceByEmailAction({
            storeId: activeStore.id,
            lang,
            toEmail: customerEmail,
            documentId: String(invoiceId),
            customerName,
            saleNumber: invoiceId,
            totalAmount: totalValue,
            issuedAt: saleDate,
            paymentMethod: paymentMethodLabel,
            itemsQuantity: totalItems,
            subtotal: subtotalValue,
            taxAmount: taxValue,
            discountAmount: 0,
            employeeName: currentEmployee?.full_name || null,
            cashRegisterName: selectedRegister.name || null,
          });
          toast.success("Factura enviada por correo");
        } catch (error: any) {
          toast.error(error?.message || "No se pudo enviar el correo");
        }
      })();
    }

    // Sync in background
    syncSale(sale.id);
    syncPending(selectedRegister.id);
    onSaleComplete?.();
  };

  const fetchRemoteSales = async () => {
    await refetchSales();
  };

  const openSaleDetails = (sale: any) => {
    setDetailsSale(sale);
    setOpenDetails(true);
    setOpenHistory(false);
  };

  const handleUpdateStatus = async () => {
    if (!detailsSale || !activeStore || !selectedRegister || !statusAction) {
      return;
    }
    const requirePin = !!activeStore.requieres_pin_cash_register;
    const pin = requirePin ? Number(pinValue) : null;
    if (requirePin && (!pinValue || pinValue.length < 4)) {
      toast.error("PIN requerido");
      return;
    }

    // Optimistic: reflect status immediately
    if (detailsSale.source === "local") {
      detailsSale.status = statusAction;
      setDetailsSale({ ...detailsSale });
    }

    const { error } = await updateSaleStatusSecureAction({
      store_id: activeStore.id,
      sale_id: detailsSale.saleId,
      new_status: statusAction,
      cash_register_id: selectedRegister.id,
      pin,
    });

    if (error) {
      toast.error(error);
      await refetchSales();
      return;
    }

    toast.success("Estado actualizado");
    setStatusAction(null);
    setPinValue("");
    await refetchSales();
  };

  const paymentOptions: Array<{
    value: "cash" | "card" | "transfer";
    label: string;
    icon: typeof IconCash;
  }> = [
    { value: "cash", label: "Efectivo", icon: IconCash },
    { value: "card", label: "Tarjeta", icon: IconCreditCard },
    { value: "transfer", label: "Transferencia", icon: IconArrowsLeftRight },
  ];

  return (
    <Sidebar
      side="right"
      className="sticky top-0 hidden h-svh border-l lg:flex transition-shadow"
    >
      <SidebarHeader className="border-b pb-0.75 h-32 flex flex-col justify-between px-4">
        <div className="flex items-center justify-between">
          <div>
            <SectionTitle>
              {isCashClosed ? "Caja cerrada" : "Venta"}
            </SectionTitle>
            <Text variant="caption">
              {isCashClosed
                ? (currentEmployee?.full_name ?? "Empleado actual")
                : selectedCustomer
                  ? selectedCustomer.full_name
                  : "Cliente final"}
            </Text>
          </div>

          <div className="flex">
            {selectedCustomer && (
              <Button
                size="icon-lg"
                className="text-muted-foreground cursor-pointer"
                variant="ghost"
                onClick={clearSelectedCustomer}
                aria-label="Quitar cliente seleccionado"
              >
                <IconUserX className="h-4 w-4" />
              </Button>
            )}
            {canSell && (
              <Button
                size="icon-lg"
                className="text-muted-foreground cursor-pointer"
                variant="ghost"
                disabled={!canUndoAction}
                onClick={() => {
                  if (!selectedRegister) return;
                  undoLastAction(selectedRegister.id);
                }}
              >
                <IconArrowBackUp className="h-4 w-4" />
              </Button>
            )}
            {canViewHistory && (
              <Button
                size="icon-lg"
                className="text-muted-foreground cursor-pointer"
                variant="ghost"
                onClick={() => {
                  setOpenHistory(true);
                  fetchRemoteSales();
                }}
              >
                <IconHistory />
              </Button>
            )}
          </div>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="p-0 gap-0"
        >
          <TabsList variant="line" className="w-fit p-0 grid grid-cols-2">
            <TabsTrigger
              className="cursor-pointer pb-0"
              value="checkout"
              disabled={isCashClosed}
            >
              Cobrar
            </TabsTrigger>
            <TabsTrigger
              className="cursor-pointer pb-0"
              value="customers"
              disabled={isCashClosed || !canViewCustomers}
            >
              Cliente
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </SidebarHeader>

      <Tabs
        value={isCashClosed ? "checkout" : activeTab}
        onValueChange={setActiveTab}
        className="flex-1 min-h-0 gap-0"
      >
        <TabsContent
          value="checkout"
          className="mt-0 flex-1 min-h-0 flex flex-col"
        >
          <SidebarContent className="flex-1 h-full overflow-auto">
            <div className="divide-y h-full divide-border/50">
              {isCashClosed ? (
                <Text
                  asChild
                  variant="muted"
                  className="p-6 h-full flex items-center justify-center text-center"
                >
                  <div>
                    Debes abrir la caja registradora
                    <br />
                    para comenzar a vender.
                  </div>
                </Text>
              ) : cartItems.length === 0 ? (
                <Text
                  asChild
                  variant="muted"
                  className="p-6 flex-1 flex items-center justify-center h-full text-center"
                >
                  <div>Agrega un producto para iniciar una venta</div>
                </Text>
              ) : (
                cartItems.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={
                      enteringItemIds.has(item.id)
                        ? { opacity: 0.6, scale: 0.98 }
                        : false
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className={cn(
                      "flex h-16 items-center gap-3 p-4 transition-colors duration-300",
                      highlightId === item.id && "bg-muted",
                    )}
                  >
                    <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <IconTag className="h-6 w-6 text-muted-foreground/20" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Text asChild weight="medium" className="truncate">
                        <p>{item.name}</p>
                      </Text>
                      <div className="flex items-center gap-2">
                        <Text asChild variant="caption">
                          <p>
                            $
                            {item.price.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </Text>
                        {overstocked(item) && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                            Sobre stock
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-7 w-7 cursor-pointer shadow-none text-muted-foreground"
                        onClick={() =>
                          updateQuantity(
                            selectedRegister?.id ?? "",
                            item.id,
                            item.quantity - 1,
                          )
                        }
                      >
                        <IconMinus className="size-3!" />
                      </Button>
                      <div className="w-12">
                        {inlineEditId === item.id ? (
                          <Input
                            className={cn(
                              "h-7 w-12 text-center text-sm px-1 tabular-nums",
                              isQtyInvalid(inlineQty) && "border-destructive",
                            )}
                            type="number"
                            min="1"
                            max={MAX_QTY}
                            value={inlineQty}
                            autoFocus
                            onChange={(e) => setInlineQty(e.target.value)}
                            onBlur={() => {
                              const qty = Number(inlineQty);
                              if (!isQtyInvalid(inlineQty))
                                applyQuantity(item.id, qty);
                              setInlineEditId(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                const qty = Number(inlineQty);
                                if (!isQtyInvalid(inlineQty))
                                  applyQuantity(item.id, qty);
                                setInlineEditId(null);
                              }
                              if (e.key === "Escape") {
                                setInlineEditId(null);
                              }
                            }}
                          />
                        ) : (
                          <span
                            className="w-12 inline-flex justify-center text-sm cursor-pointer tabular-nums"
                            onDoubleClick={() => {
                              setInlineEditId(item.id);
                              setInlineQty(String(item.quantity));
                            }}
                          >
                            {item.quantity}
                          </span>
                        )}
                      </div>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-7 w-7 cursor-pointer text-muted-foreground shadow-none"
                        onClick={() =>
                          updateQuantity(
                            selectedRegister?.id ?? "",
                            item.id,
                            item.quantity + 1,
                          )
                        }
                      >
                        <IconPlus className="size-3!" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 shadow-none w-7 text-muted-foreground"
                      onClick={() => openEditModal(item)}
                    >
                      <IconPencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shadow-none text-destructive"
                      onClick={() =>
                        removeItem(selectedRegister?.id ?? "", item.id)
                      }
                    >
                      <IconTrash className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))
              )}
            </div>
          </SidebarContent>
          <SidebarFooter
            className={cn("p-4 space-y-2", !isCashClosed && "border-t")}
          >
            {!isCashClosed && (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <Text asChild variant="muted">
                    <span>Productos</span>
                  </Text>
                  <Text asChild>
                    <span>{totalItems}</span>
                  </Text>
                </div>

                <div className="flex justify-between">
                  <Text asChild variant="muted">
                    <span>Subtotal</span>
                  </Text>
                  <Text asChild>
                    <span>
                      $
                      {subtotalValue.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </Text>
                </div>

                <div className="flex justify-between">
                  <Text asChild variant="muted">
                    <span>Impuesto</span>
                  </Text>
                  <Text asChild>
                    <span>
                      $
                      {taxValue.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </Text>
                </div>

                <div className="flex justify-between">
                  <Text asChild variant="muted">
                    <span>Descuento</span>
                  </Text>
                  <Text asChild>
                    <span>$0.00</span>
                  </Text>
                </div>

                <div className="border-t border-dashed" />

                <div className="flex justify-between text-xl font-bold">
                  <Text asChild weight="semibold" className="text-xl">
                    <span>Total</span>
                  </Text>
                  <Text asChild weight="semibold" className="text-xl">
                    <span>
                      $
                      {totalValue.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </Text>
                </div>
              </div>
            )}

            <Button
              variant="default"
              size="lg"
              className={cn(
                "w-full cursor-pointer",
                !isCashClosed && "bg-blue-700 text-white hover:bg-blue-700/80",
              )}
              onClick={() => {
                if (isCashClosed) {
                  setOpenCashModal(true);
                  return;
                }
                if (isMonthlySalesLimitReached) {
                  showMonthlySalesLimitToast();
                  return;
                }
                setOpenSaleModal(true);
              }}
              disabled={
                isCashClosed
                  ? !selectedRegister
                  : !canSell
              }
            >
              {isCashClosed ? "Abrir caja" : "Cobrar"}
            </Button>
          </SidebarFooter>
        </TabsContent>

        {!isCashClosed && canViewCustomers && (
          <TabsContent
            value="customers"
            className="mt-0 flex-1 min-h-0 flex flex-col"
          >
            <div className="p-4 border-b space-y-2">
              <div className="flex items-center gap-2">
                <InputGroup>
                  <InputGroupInput
                    placeholder="Buscar cliente..."
                    value={customerSearch}
                    onChange={(event) => setCustomerSearch(event.target.value)}
                  />
                  <InputGroupAddon align="inline-end">
                    <IconSearch className="size-4 text-muted-foreground" />
                  </InputGroupAddon>
                </InputGroup>
                <Button
                  variant="outline"
                  size="icon"
                  className="cursor-pointer"
                  onClick={() => {
                    if (isCustomersLimitReached) {
                      showCustomersLimitToast();
                      return;
                    }
                    setOpenCustomerSheet(true);
                  }}
                  aria-label="Crear cliente"
                  disabled={!canCreateCustomer || isCustomersLimitReached}
                >
                  <IconUserPlus className="size-4" />
                </Button>
              </div>
            </div>

            <SidebarContent className="flex-1 overflow-auto">
              {customersLoading ? (
                <div className="p-4 space-y-2">
                  {[0, 1, 2, 3].map((index) => (
                    <Skeleton key={index} className="h-14 w-full" />
                  ))}
                </div>
              ) : customers.length === 0 ? (
                <Text asChild variant="muted" className="p-6 text-center">
                  <div>No hay clientes activos para seleccionar.</div>
                </Text>
              ) : (
                <div className="divide-y">
                  {customers.map((customer) => (
                    <div
                      key={customer.id}
                      role="button"
                      tabIndex={0}
                      className={cn(
                        "w-full text-left p-4 hover:bg-muted/50 transition-colors cursor-pointer",
                        selectedCustomer?.id === customer.id && "bg-muted",
                      )}
                      onClick={() => handleSelectCustomer(customer)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleSelectCustomer(customer);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <Text asChild weight="medium" className="truncate">
                            <div>{customer.full_name}</div>
                          </Text>
                          <Text asChild variant="caption" className="truncate">
                            <div>
                              {canViewFullCustomerPII
                                ? customer.phone
                                : maskPhone(customer.phone)}
                              {customer.email
                                ? ` • ${
                                    canViewFullCustomerPII
                                      ? customer.email
                                      : maskEmail(customer.email)
                                  }`
                                : ""}
                            </div>
                          </Text>
                        </div>
                        {selectedCustomer?.id === customer.id ? (
                          <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="h-auto p-0 text-destructive cursor-pointer"
                            onClick={(event) => {
                              event.stopPropagation();
                              clearSelectedCustomer();
                            }}
                          >
                            Quitar
                          </Button>
                        ) : (
                          <span className="size-4" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SidebarContent>
          </TabsContent>
        )}
      </Tabs>

      {activeStore?.id && currentEmployee?.id && canCreateCustomer && (
        <CustomerFormSheet
          open={openCustomerSheet}
          onOpenChange={setOpenCustomerSheet}
          storeId={activeStore.id}
          actorEmployeeId={currentEmployee.id}
          onCompleted={() => {
            queryClient.invalidateQueries({
              queryKey: ["store-customers", activeStore.id],
            });
          }}
        />
      )}
      {selectedRegister && activeStore && (
        <OpenCashSessionModal
          open={openCashModal}
          onOpenChange={setOpenCashModal}
          storeId={activeStore.id}
          cashRegisterId={selectedRegister.id}
          requirePin={currentEmployee?.requieres_pin_cash_register ?? true}
          onOpened={refreshCashSession}
        />
      )}

      <Dialog open={openHistory} onOpenChange={setOpenHistory}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Ventas recientes</DialogTitle>
          </DialogHeader>

          <div className="flex flex-wrap gap-2">
            <Input
              className="min-w-55 flex-1"
              placeholder="Buscar por Invoice ID"
              value={invoiceFilter}
              onChange={(e) => setInvoiceFilter(e.target.value)}
            />
            <Button onClick={fetchRemoteSales}>Buscar</Button>
          </div>
          <div className="max-h-[52vh] overflow-auto space-y-3 pb-4 min-h-[52vh]">
            {loadingRemote ? (
              <div className="space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-dashed bg-muted/10 p-3 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-4 w-40" />
                    <div className="border-t border-dashed pt-3">
                      <div className="flex gap-2">
                        <Skeleton className="h-8 w-24" />
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-16" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : mergedSales.length === 0 ? (
              <div className="text-xs text-muted-foreground">
                No hay ventas.
              </div>
            ) : (
              mergedSales.map((sale) => (
                <div
                  key={sale.key}
                  className="rounded-lg border border-dashed bg-muted/10 p-3 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        Factura
                      </div>
                      <div className="text-base font-semibold font-mono">
                        #{sale.invoiceId ?? "—"}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(sale.saleDate).toLocaleString()}
                      </div>
                    </div>
                    <Badge
                      className={cn(
                        "text-[10px]",
                        (sale.status === "synced" ||
                          sale.status === "completed") &&
                          "bg-emerald-500/10 text-emerald-700",
                        sale.status === "pending" &&
                          "bg-amber-500/10 text-amber-700",
                        sale.status === "syncing" &&
                          "bg-sky-500/10 text-sky-700",
                        sale.status === "failed" &&
                          "bg-red-500/10 text-red-700",
                        sale.status === "canceled" &&
                          "bg-red-500/10 text-red-700",
                        sale.status === "returned" &&
                          "bg-blue-500/10 text-blue-700",
                      )}
                    >
                      {sale.status === "synced"
                        ? "Sincronizada"
                        : sale.status === "completed"
                          ? "Completada"
                          : sale.status === "pending"
                            ? "Pendiente"
                            : sale.status === "syncing"
                              ? "Sincronizando"
                              : sale.status === "failed"
                                ? "Fallida"
                                : sale.status === "canceled"
                                  ? "Cancelada"
                                  : sale.status === "returned"
                                    ? "Devuelta"
                                    : sale.status}
                    </Badge>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="text-sm">
                      <div className="text-xs text-muted-foreground">Total</div>
                      <div className="font-semibold">
                        {currencySymbol}
                        {sale.total.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-sm">
                      <div className="text-xs text-muted-foreground">
                        Recibido
                      </div>
                      <div className="font-semibold">
                        {currencySymbol}
                        {(sale.moneyReceived ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {sale.employeeName && (
                    <div className="text-xs text-muted-foreground">
                      Cajero: {sale.employeeName}
                    </div>
                  )}

                  {sale.status === "failed" && sale.error && (
                    <div className="text-xs text-red-600">
                      Error: {sale.error}
                    </div>
                  )}

                  {(sale.isOffline || sale.changeAmount != null) && (
                    <div className="text-xs text-muted-foreground flex flex-wrap gap-2">
                      {sale.isOffline && (
                        <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-700">
                          Offline
                        </span>
                      )}
                      {(sale.changeAmount ?? 0) > 0 && (
                        <span>
                          Cambio: {currencySymbol}
                          {(sale.changeAmount ?? 0).toLocaleString()}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="border-t border-dashed pt-3" />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openSaleDetails(sale)}
                    >
                      Ver detalles
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadSalePdf({
                          saleId: sale.saleId,
                          invoiceId: sale.invoiceId ?? null,
                          format:
                            sale.receiptType === "ticket" ? "ticket" : "a4",
                          storeName: activeStore?.name || "Venta",
                          createdAt: sale.saleDate,
                          method: sale.method ?? "cash",
                          items: (sale.items || []).map((i) => ({
                            name: i.name,
                            qty: i.qty,
                            price: i.unit_price,
                            total: i.unit_price * i.qty,
                          })),
                          subtotal: sale.subtotal || 0,
                          tax: sale.tax || 0,
                          total: sale.total,
                          currencySymbol,
                        })
                      }
                      disabled={
                        sale.status !== "synced" && sale.status !== "completed"
                      }
                    >
                      PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={
                        sale.status !== "synced" && sale.status !== "completed"
                      }
                    >
                      Ticket
                    </Button>
                    {(sale.status === "pending" ||
                      sale.status === "failed") && (
                      <Button
                        size="sm"
                        onClick={() =>
                          sale.source === "local" && syncSale(sale.saleId)
                        }
                      >
                        Reintentar
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {mergedSales.some(
            (sale) => sale.status === "pending" || sale.status === "failed",
          ) && (
            <div className="mt-2">
              <Button
                variant="outline"
                className="w-full"
                onClick={() =>
                  selectedRegister && syncPending(selectedRegister.id)
                }
              >
                Reintentar pendientes
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Sheet open={openDetails} onOpenChange={setOpenDetails}>
        <SheetContent className="sm:max-w-lg gap-0! overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Detalle de venta</SheetTitle>
          </SheetHeader>

          {detailsSale && (
            <div className="space-y-5 px-4">
              <div className="rounded-xl border border-dashed bg-muted/10 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      Factura
                    </div>
                    <div className="text-lg font-semibold">
                      #{detailsSale.invoiceId ?? "—"}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {detailsSale
                        ? new Date(detailsSale.saleDate).toLocaleString()
                        : ""}
                    </div>
                  </div>
                  <Badge
                    className={cn(
                      "text-[10px]",
                      (detailsSale.status === "synced" ||
                        detailsSale.status === "completed") &&
                        "bg-emerald-500/10 text-emerald-700",
                      detailsSale.status === "pending" &&
                        "bg-amber-500/10 text-amber-700",
                      detailsSale.status === "syncing" &&
                        "bg-sky-500/10 text-sky-700",
                      detailsSale.status === "failed" &&
                        "bg-red-500/10 text-red-700",
                      detailsSale.status === "canceled" &&
                        "bg-red-500/10 text-red-700",
                      detailsSale.status === "returned" &&
                        "bg-blue-500/10 text-blue-700",
                    )}
                  >
                    {detailsSale.status === "synced"
                      ? "Sincronizada"
                      : detailsSale.status === "completed"
                        ? "Completada"
                        : detailsSale.status === "pending"
                          ? "Pendiente"
                          : detailsSale.status === "syncing"
                            ? "Sincronizando"
                            : detailsSale.status === "failed"
                              ? "Fallida"
                              : detailsSale.status === "canceled"
                                ? "Cancelada"
                                : detailsSale.status === "returned"
                                  ? "Devuelta"
                                  : detailsSale.status}
                  </Badge>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-xs text-muted-foreground">Total</div>
                    <div className="text-lg font-semibold">
                      {currencySymbol}
                      {detailsSale.total.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Recibido
                    </div>
                    <div className="text-lg font-semibold">
                      {currencySymbol}
                      {(detailsSale.moneyReceived ?? 0).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="mt-3 text-xs text-muted-foreground">
                  {detailsSale.employeeName
                    ? `Cajero: ${detailsSale.employeeName}`
                    : "Cajero: —"}
                </div>
              </div>

              {detailsSale.items && detailsSale.items.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Items</div>
                  <div className="space-y-2">
                    {detailsSale.items.map((i: any, idx: number) => (
                      <div
                        key={`${i.name}-${idx}`}
                        className="flex items-start justify-between gap-3 text-sm border-b border-dashed pb-2 last:border-b-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <div className="truncate">{i.name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {i.qty} x {currencySymbol}
                            {i.unit_price.toLocaleString()}
                          </div>
                        </div>
                        <span className="font-medium">
                          {currencySymbol}
                          {(i.total ?? i.unit_price * i.qty).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-dashed bg-muted/5 p-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">
                    {currencySymbol}
                    {(detailsSale.subtotal ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Impuesto</span>
                  <span className="font-medium">
                    {currencySymbol}
                    {(detailsSale.tax ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="border-t border-dashed" />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span>
                    {currencySymbol}
                    {detailsSale.total.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                <div>
                  Método de pago:{" "}
                  <span className="text-foreground">
                    {(detailsSale.method ?? "cash") === "card"
                      ? "Tarjeta"
                      : "Efectivo"}
                  </span>
                </div>
                <div>
                  Recibo:{" "}
                  <span className="text-foreground">
                    {detailsSale.receiptType === "pdf" ? "PDF" : "Ticket"}
                  </span>
                </div>
                {(detailsSale.method ?? "cash") === "cash" && (
                  <div className="sm:col-span-2">
                    Cambio:{" "}
                    <span className="text-foreground">
                      {currencySymbol}
                      {(detailsSale.changeAmount ?? 0).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    downloadSalePdf({
                      saleId: detailsSale.saleId,
                      invoiceId: detailsSale.invoiceId ?? null,
                      format:
                        detailsSale.receiptType === "ticket" ? "ticket" : "a4",
                      storeName: activeStore?.name || "Venta",
                      createdAt: detailsSale.saleDate,
                      method: detailsSale.method ?? "cash",
                      items: (detailsSale.items || []).map((i: any) => ({
                        name: i.name,
                        qty: i.qty,
                        price: i.unit_price,
                        total: i.unit_price * i.qty,
                      })),
                      subtotal: detailsSale.subtotal || 0,
                      tax: detailsSale.tax || 0,
                      total: detailsSale.total,
                      currencySymbol,
                    })
                  }
                >
                  PDF
                </Button>
                <Button size="sm" variant="outline">
                  Ticket
                </Button>
                {detailsSale.status !== "synced" &&
                  detailsSale.status !== "canceled" &&
                  detailsSale.status !== "returned" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setStatusAction("canceled")}
                      >
                        Cancelar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setStatusAction("returned")}
                      >
                        Devolver
                      </Button>
                    </>
                  )}
              </div>
            </div>
          )}

          <SheetFooter className="pt-4">
            <Button variant="outline" onClick={() => setOpenDetails(false)}>
              Cerrar
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog
        open={!!statusAction}
        onOpenChange={(open) => {
          if (!open) {
            setStatusAction(null);
            setPinValue("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {statusAction === "canceled"
                ? "Cancelar factura"
                : "Marcar como devuelta"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {statusAction === "canceled"
                ? "Esta acción cancelará la factura y no podrá revertirse."
                : "Esta acción marcará la factura como devuelta."}
            </div>

            {!!activeStore?.requieres_pin_cash_register ? (
              <div className="space-y-2">
                <div className="text-sm font-medium">PIN de autorización</div>
                <InputOTP maxLength={4} value={pinValue} onChange={setPinValue}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                No se requiere PIN para esta acción.
              </div>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setStatusAction(null);
                setPinValue("");
              }}
            >
              Volver
            </Button>
            <Button
              onClick={handleUpdateStatus}
              className="bg-destructive text-destructive-foreground"
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openSaleModal} onOpenChange={setOpenSaleModal}>
        <DialogContent className="max-w-md p-0">
          <DialogHeader className="px-4 pt-4">
            <DialogTitle>Confirmar venta</DialogTitle>
            <DialogDescription>
              Revisa el comprobante, método de pago y total antes de finalizar.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-4 pb-2">
            <div className="space-y-2">
              <div className="space-y-2">
                <Text variant="muted" className="text-muted-foreground">
                  Comprobante
                </Text>
                <Select
                  value={receiptUiType}
                  onValueChange={(value) => {
                    if (value === "email") {
                      if (!selectedCustomer?.email) {
                        toast.error("Selecciona un cliente con email");
                        return;
                      }
                      setReceiptUiType("email");
                      setReceiptType("pdf");
                      toast.success(
                        `Se enviará al correo ${maskEmail(selectedCustomer.email)}`,
                      );
                      return;
                    }
                    setReceiptUiType(value as "ticket" | "pdf");
                    setReceiptType(value as "ticket" | "pdf");
                  }}
                >
                  <SelectTrigger
                    id={receiptId}
                    className="h-10! w-full cursor-pointer [&>span]:flex [&>span]:items-center [&>span]:gap-2"
                  >
                    <SelectValue placeholder="Selecciona formato" />
                  </SelectTrigger>
                  <SelectContent className="[&_*[role=option]>span>svg]:shrink-0 [&_*[role=option]>span]:flex [&_*[role=option]>span]:gap-2">
                    <SelectItem value="ticket">
                      <IconPrinter aria-hidden="true" size={16} />
                      <span className="truncate">Imprimir Recivo</span>
                    </SelectItem>
                    <SelectItem value="pdf">
                      <IconFileTypePdf aria-hidden="true" size={16} />
                      <span className="truncate">Descargar PDF</span>
                    </SelectItem>
                    <SelectItem
                      value="email"
                      disabled={!selectedCustomer?.email}
                    >
                      <IconMail aria-hidden="true" size={16} />
                      <span className="truncate">
                        Enviar al cliente por correo
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 rounded-md py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      Facturación electrónica
                    </div>
                    <Text variant="caption" className="text-muted-foreground">
                      {!hasFiscalCompanyProfile
                        ? "Completa los datos de la empresa para habilitar esta opción."
                        : issueElectronicInvoice
                          ? !selectedCustomer
                            ? "Selecciona un cliente para emitirla."
                            : !selectedCustomer.is_fiscal_complete
                              ? "El cliente no tiene datos fiscales completos."
                              : "Se enviará a validación DIAN al sincronizar la venta."
                          : "Actívala solo si el cliente requiere factura DIAN."}
                    </Text>
                  </div>
                  <Switch
                    checked={issueElectronicInvoice}
                    disabled={!hasFiscalCompanyProfile || !selectedCustomer}
                    onCheckedChange={setIssueElectronicInvoice}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Text variant="muted" className="text-muted-foreground">
                Método de pago
              </Text>
              <RadioGroup
                className="grid grid-cols-3 gap-2"
                value={paymentUiMethod}
                onValueChange={(value) => {
                  const nextValue = value as "cash" | "card" | "transfer";
                  setPaymentUiMethod(nextValue);
                  setMethod(nextValue === "cash" ? "cash" : "card");
                }}
              >
                {paymentOptions.map((option) => {
                  const Icon = option.icon;
                  const optionId = `${paymentId}-${option.value}`;
                  return (
                    <div
                      key={option.value}
                      className="relative flex cursor-pointer items-center justify-center gap-2 rounded-md border border-input px-2 py-2.5 text-sm outline-none transition-colors hover:bg-muted/20 has-data-[state=checked]:bg-muted has-data-[state=checked]:text-primary"
                    >
                      <RadioGroupItem
                        className="sr-only"
                        id={optionId}
                        value={option.value}
                      />
                      <Icon
                        aria-hidden="true"
                        className="opacity-70"
                        size={16}
                      />
                      <label
                        className="cursor-pointer after:absolute after:inset-0"
                        htmlFor={optionId}
                      >
                        {option.label}
                      </label>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>

            {method === "cash" && (
              <div className="space-y-2">
                <CurrencyField
                  label="Monto recibido"
                  value={received}
                  config={POS_COUNTRY_CONFIG[storeCountry]}
                  onChange={setReceived}
                  hasForm={false}
                  className="h-10"
                  placeholder="Ingresa el monto recibido"
                />
                {received !== null && received < totalValue && (
                  <div className="text-xs text-muted-foreground">
                    Monto insuficiente
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5 pb-1">
              <div className="space-y-1 rounded-md bg-muted p-2">
                {selectedCustomer && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Cliente</span>
                    <span>{selectedCustomer.full_name}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-medium">
                    {currencySymbol}
                    {totalValue.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Cambio</span>
                  <span>
                    {currencySymbol}
                    {Math.max(0, (received ?? 0) - totalValue).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="grid w-full grid-cols-2 px-4 pb-4 pt-2">
            <Button
              variant="ghost"
              size={"lg"}
              className="cursor-pointer"
              onClick={() => setOpenSaleModal(false)}
            >
              Cancelar
            </Button>
            <Button
              size={"lg"}
              onClick={handleConfirmSale}
              disabled={
                !selectedRegister ||
                cartItems.length === 0 ||
                isMonthlySalesLimitReached ||
                (issueElectronicInvoice &&
                  (!selectedCustomer ||
                    !selectedCustomer.is_fiscal_complete)) ||
                (method === "cash" &&
                  (received === null || received < totalValue))
              }
              className={cn(
                "cursor-pointer bg-green-600 text-white hover:bg-green-700",
                "disabled:bg-muted disabled:text-muted-foreground",
              )}
            >
              Confirmar venta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openSaleSummary} onOpenChange={setOpenSaleSummary}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Venta completada</DialogTitle>
          </DialogHeader>
          {saleSummary && (
            <div className="space-y-4">
              <div className="rounded-lg border border-dashed bg-muted/10 p-4">
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Resumen
                </div>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <div className="text-xs text-muted-foreground">Total</div>
                    <div className="text-xl font-semibold text-emerald-700">
                      {currencySymbol}
                      {saleSummary.total.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Recibido
                    </div>
                    <div className="text-base font-medium">
                      {currencySymbol}
                      {saleSummary.moneyReceived.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Cambio</div>
                    <div className="text-base font-semibold text-emerald-700">
                      {currencySymbol}
                      {saleSummary.change.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Método</div>
                    <div className="text-base font-medium">
                      {saleSummary.method === "cash" ? "Efectivo" : "Tarjeta"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Recibo</div>
                    <div className="text-base font-medium">
                      {saleSummary.receiptType === "ticket" ? "Ticket" : "PDF"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Electrónica
                    </div>
                    <div className="text-base font-medium">
                      {saleSummary.issueElectronicInvoice ? "Sí" : "No"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Items</div>
                    <div className="text-base font-medium">
                      {saleSummary.items.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Factura</div>
                    <div className="text-base font-mono">
                      #{saleSummary.invoiceId}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Se cerrará en {summaryCountdown}s</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setOpenSaleSummary(false)}
                >
                  Cerrar ahora
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!editingItemId}
        onOpenChange={(open) => !open && setEditingItemId(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar producto</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Cantidad</div>
                <Input
                  type="number"
                  min="1"
                  max={MAX_QTY}
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  className={cn(isQtyInvalid(editQty) && "border-destructive")}
                />
                <div className="text-[11px] text-muted-foreground">
                  Máximo {MAX_QTY} unidades
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Precio</div>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              {[1, 3, 5].map((delta) => (
                <Button
                  key={delta}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const current = Number(editQty) || 0;
                    const next = Math.min(MAX_QTY, current + delta);
                    setEditQty(String(next));
                  }}
                >
                  +{delta}
                </Button>
              ))}
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setEditingItemId(null)}>
              Cancelar
            </Button>
            <Button onClick={saveEdit}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sidebar>
  );
}
