"use client";
import {
  countSaleItemsQuantity,
  formatSaleItemQuantity,
  useCartStore,
  type CartItem,
} from "@features/pos";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useCashRegisterStore } from "@features/cash-registers";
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
  IconFileTypePdf,
  IconMail,
  IconArrowsLeftRight,
  IconArrowBackUp,
  IconEye,
  IconExternalLink,
  IconFileDescription,
  IconSearch,
  IconUserPlus,
  IconUserX,
  IconX,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { formatDateTime as formatDateTimeValue } from "@/lib/format/date-time";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  downloadElectronicInvoiceDocumentAction,
  getElectronicInvoiceDetailAction,
  getElectronicInvoicesAction,
  type ElectronicInvoiceRow,
} from "@features/fiscal";
import { sendInvoiceByEmailAction } from "@features/fiscal";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePOSSales, buildLocalSale } from "@features/pos";
import { applyOptimisticSaleToStoreBusinessOverview } from "@features/stores";
import { useStore, useStoreDateFormatter } from "@features/stores";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { downloadSalePdf } from "@features/pos";
import { toast } from "sonner";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { useSalesHistory } from "@features/pos";
import { useActiveStoreEnvironment } from "@features/stores";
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
import {
  getSaleByIdOrNumberAction,
  updateSaleStatusSecureAction,
} from "@features/pos";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CurrencyField } from "@features/pos";
import { usePOSSalePreferences } from "@features/pos";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { useKeyboardShortcuts } from "@shared/hooks";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { usePOSSession } from "@features/pos";
import { usePOSCashSession } from "@features/cash-registers";
import { useCustomers } from "@features/customers";
import { Customer } from "@/types/customer";
import { CustomerFormSheet } from "@features/customers";
import { OpenCashSessionModal } from "./open-cash-session-modal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { maskEmail, maskPhone } from "@features/pos";
import { PageTitle, SectionTitle, Text } from "@/components/common/typography";
import { getRolePermissionPolicy } from "@features/pos";
import { getStoreFiscalProfileAction } from "@features/stores";
import { usePlanLimit } from "@features/billing";
import { useBillingUsageStore } from "@features/billing";
import { buildDianInvoicePdfFromFactus } from "@features/fiscal";
import { supportsElectronicInvoicingByCountry } from "@features/fiscal";
import { useTranslation } from "react-i18next";
import { useIsMobile } from "@shared/hooks";
import { getDefaultMposCoreClient } from "@/lib/mpos-core/client";
import { getMposCoreErrorDisplayMessage } from "@/lib/mpos-core/error-copy";
import { getStoredMposCoreReceiptPreferences } from "@/lib/mpos-core/receipt-preferences";
import { buildBridgeReceiptDocument } from "@/lib/mpos-core/receipt-document";
import { hasStoredMposCoreBridgeCredentials } from "@/lib/mpos-core/storage";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  formatStockQuantity,
  formatStockQuantityInput,
  getStockQuantityInputExample,
  type MeasureUnitCode,
  MAX_STOCK_QTY_DECIMALS,
  parseStockQuantityInput,
} from "@features/inventory";
import { getCartItemPricePrefix } from "./cart-item-display.helpers";

function getCartItemNameParts(item: CartItem): { child: string; parent: string } | null {
  if (item.parent_name) {
    const match = item.name.match(/^.+\((.+)\)$/);
    return match ? { child: match[1], parent: item.parent_name } : null;
  }
  if (item.sellable_type === "presentation") {
    const match = item.name.match(/^(.+)\s\((.+)\)$/);
    if (match) return { child: match[2], parent: match[1] };
  }
  return null;
}

function truncate(str: string, max: number) {
  return str.length > max ? str.slice(0, max) + "…" : str;
}

function formatCartItemPrice(item: CartItem, currencySymbol: string) {
  const formatted = `${currencySymbol}${item.price.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  if (item.product_kind === "bulk") {
    const unit = item.sale_unit_label?.trim() || item.inventory_unit_label?.trim();
    return unit ? `${formatted} / ${unit}` : formatted;
  }

  if (item.sellable_type === "presentation" && item.unit_factor > 1) {
    return `${formatted} × ${item.unit_factor}`;
  }

  return formatted;
}

function CartItemNameDisplay({ item, currencySymbol }: { item: CartItem; currencySymbol: string }) {
  const { t } = useTranslation("app-sell");
  const parts = getCartItemNameParts(item);
  const displayName = parts ? parts.child : item.name;

  const lineSubtotal = item.price * item.quantity;
  const lineTax = lineSubtotal * (item.tax / 100);
  const lineTotal = lineSubtotal + lineTax;
  const fmt = (n: number) =>
    `${currencySymbol}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const qtyDisplay = formatSaleItemQuantity(item);

  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Text asChild weight="medium" className="truncate cursor-default">
          <p>{displayName}</p>
        </Text>
      </HoverCardTrigger>
      <HoverCardContent className="flex w-64 flex-col gap-0.5">
        <div className="font-semibold text-sm leading-tight">{displayName}</div>
        {parts && (
          <div className="text-sm text-muted-foreground leading-tight">{parts.parent}</div>
        )}
        <div className="mt-1 text-xs text-muted-foreground">
          {formatCartItemPrice(item, currencySymbol)}
        </div>
        <div className="mt-1 flex flex-col gap-0.5 border-t pt-1.5 text-xs text-muted-foreground">
          <span>
            {qtyDisplay} × {fmt(item.price)} = {fmt(lineSubtotal)}
          </span>
          {item.tax > 0 && (
            <span>{t("sidebar.cart.taxLine", { rate: item.tax })}: {fmt(lineTax)}</span>
          )}
          <span className="font-medium text-foreground">{t("sidebar.cart.totalLine")}: {fmt(lineTotal)}</span>
        </div>
        {(item.category || item.sku || item.barcode) && (
          <div className="mt-1 flex flex-col gap-0.5 border-t pt-1.5 text-xs text-muted-foreground">
            {item.category && <span>{item.category}</span>}
            {item.barcode && <span>{item.barcode}</span>}
            {!item.barcode && item.sku && <span>SKU · {item.sku}</span>}
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  );
}

const EMPTY_CART_ITEMS: CartItem[] = [];

function getImplicitDecimalDigitsForMeasureUnit(
  measureUnitCode?: MeasureUnitCode | null,
) {
  switch (measureUnitCode) {
    case "kg":
    case "lb":
    case "oz":
    case "l":
    case "gal":
      return 1;
    case "m":
      return 2;
    default:
      return 0;
  }
}

function formatBulkEditInitialValue(
  quantity: number,
  options: {
    locale: string;
    decimalSeparator: string;
    thousandSeparator: string;
    measureUnitCode?: MeasureUnitCode | null;
  },
) {
  const implicitDigits = getImplicitDecimalDigitsForMeasureUnit(
    options.measureUnitCode,
  );
  const normalized = Number(quantity.toFixed(MAX_STOCK_QTY_DECIMALS));
  const decimalsText = String(normalized).split(".")[1] ?? "";

  if (implicitDigits > 0 && decimalsText.length <= implicitDigits) {
    const fixed = normalized.toFixed(implicitDigits);
    const [integerPart, decimalPart = ""] = fixed.split(".");
    const groupedInteger = Number(integerPart).toLocaleString(options.locale);

    return {
      value: decimalPart
        ? `${groupedInteger}${options.decimalSeparator}${decimalPart}`
        : groupedInteger,
      explicitDecimal: false,
    };
  }

  return {
    value: formatStockQuantityInput(
      formatStockQuantity(normalized, options.locale),
      {
        decimalSeparator: options.decimalSeparator,
        thousandSeparator: options.thousandSeparator,
        maxDecimals: MAX_STOCK_QTY_DECIMALS,
        measureUnitCode: options.measureUnitCode ?? "unit",
        explicitDecimal: true,
      },
    ),
    explicitDecimal: true,
  };
}

async function toDataUrlFromImageUrl(url: string | null | undefined) {
  if (!url?.trim()) {
    return null;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }

    const blob = await response.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === "string" ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function buildDianDocumentUrl(fiscal_uid: string, environment?: string | null) {
  const baseUrl =
    environment === "production"
      ? "https://catalogo-vpfe.dian.gov.co/Document/FindDocument"
      : "https://catalogo-vpfe-hab.dian.gov.co/Document/FindDocument";
  const params = new URLSearchParams({ DocumentKey: fiscal_uid });
  return `${baseUrl}?${params.toString()}`;
}

function downloadBase64File(
  base64Content: string,
  fileName: string,
  mimeType: string,
) {
  const binary = atob(base64Content);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface HistorySaleDetailItem {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  tax_amount: number;
  line_total?: number | null;
}

interface HistorySaleDetailPayload {
  found: boolean;
  has_electronic_invoice: boolean;
  sale: {
    id: string;
    sale_number: number;
    cash_register_id: string | null;
    customer_name: string | null;
    employee_name: string;
    cash_register_name: string | null;
    status: string;
    payment_method: string | null;
    payment_amount: number | null;
    money_received: number | null;
    change_amount: number | null;
    subtotal: number;
    discount_total: number;
    tax_total: number;
    grand_total: number;
    currency_code: string | null;
    is_refund: boolean;
    is_offline: boolean;
    notes: string | null;
    sale_date: string | null;
    sale_timezone?: string | null;
    created_at: string;
  };
  items: HistorySaleDetailItem[];
  fiscal?: {
    status?: string | null;
    reference_code?: string | null;
    invoice_number?: string | null;
    fiscal_uid?: string | null;
  };
}

interface HistorySaleListItem {
  key: string;
  source: "local" | "remote";
  saleId: string;
  saleNumber: number | null;
  invoiceId: number | null;
  saleDate: string;
  saleTimeZone?: string | null;
  createdAt: string;
  total: number;
  subtotal: number;
  tax: number;
  discount: number;
  moneyReceived: number | null;
  changeAmount: number | null;
  method: "cash" | "card" | "transfer";
  receiptType: "none" | "ticket" | "pdf";
  isOffline: boolean;
  status: string;
  cashRegisterId: string | null;
  cashRegisterName: string | null;
  customerName: string | null;
  customerEmail: string | null;
  currencyCode: string | null;
  hasElectronicInvoice: boolean;
  electronicInvoiceStatus: string | null;
  fiscal_uid: string | null;
  employeeId: string | null;
  employeeName: string | null;
  items: Array<{
    id?: string;
    name: string;
    qty: number;
    unit_price: number;
    total?: number;
  }>;
  error?: string | null;
}

function createHistoryDetailPlaceholder(
  sale: HistorySaleListItem,
): HistorySaleDetailPayload {
  return {
    found: true,
    has_electronic_invoice: sale.hasElectronicInvoice,
    sale: {
      id: sale.saleId,
      sale_number: sale.saleNumber ?? sale.invoiceId ?? 0,
      cash_register_id: sale.cashRegisterId,
      customer_name: sale.customerName,
      employee_name: sale.employeeName ?? "-",
      cash_register_name: sale.cashRegisterName,
      status: sale.status,
      payment_method: sale.method,
      payment_amount: sale.total,
      money_received: sale.moneyReceived,
      change_amount: sale.changeAmount,
      subtotal: sale.subtotal,
      discount_total: sale.discount,
      tax_total: sale.tax,
      grand_total: sale.total,
      currency_code: sale.currencyCode,
      is_refund: sale.status === "returned",
      is_offline: sale.isOffline,
      notes: null,
      sale_date: sale.saleDate,
      sale_timezone: sale.saleTimeZone ?? null,
      created_at: sale.createdAt,
    },
    items: sale.items.map((item, index) => ({
      id: item.id || `${sale.saleId}-${index}`,
      name: item.name,
      quantity: item.qty,
      unit_price: item.unit_price,
      discount_amount: 0,
      tax_amount: 0,
      line_total: item.total ?? item.unit_price * item.qty,
    })),
    fiscal: {
      status: sale.electronicInvoiceStatus,
      invoice_number: sale.invoiceId != null ? String(sale.invoiceId) : null,
      fiscal_uid: sale.fiscal_uid,
    },
  };
}

function normalizeDetailsSale(detailsSale: any): HistorySaleListItem | null {
  if (!detailsSale) return null;

  const nestedSale = detailsSale.sale;
  const base = nestedSale && typeof nestedSale === "object" ? nestedSale : null;

  return {
    key:
      detailsSale.key ?? `detail:${detailsSale.saleId ?? base?.id ?? "sale"}`,
    source: detailsSale.source ?? "remote",
    saleId: detailsSale.saleId ?? base?.id ?? "",
    saleNumber:
      detailsSale.saleNumber ??
      detailsSale.invoiceId ??
      base?.sale_number ??
      null,
    invoiceId:
      detailsSale.invoiceId ??
      (detailsSale.fiscal?.invoice_number != null
        ? Number(detailsSale.fiscal.invoice_number) || null
        : null),
    saleDate: detailsSale.saleDate ?? base?.sale_date ?? base?.created_at ?? "",
    saleTimeZone: detailsSale.saleTimeZone ?? base?.sale_timezone ?? null,
    createdAt: detailsSale.createdAt ?? base?.created_at ?? "",
    total: Number(detailsSale.total ?? base?.grand_total ?? 0),
    subtotal: Number(detailsSale.subtotal ?? base?.subtotal ?? 0),
    tax: Number(detailsSale.tax ?? base?.tax_total ?? 0),
    discount: Number(detailsSale.discount ?? base?.discount_total ?? 0),
    moneyReceived: detailsSale.moneyReceived ?? base?.money_received ?? null,
    changeAmount: detailsSale.changeAmount ?? base?.change_amount ?? null,
    method:
      detailsSale.method ??
      (base?.payment_method === "transfer"
        ? "transfer"
        : base?.payment_method === "card"
          ? "card"
          : "cash"),
    receiptType: detailsSale.receiptType ?? "none",
    isOffline: Boolean(detailsSale.isOffline ?? base?.is_offline ?? false),
    status: detailsSale.status ?? base?.status ?? "completed",
    cashRegisterId:
      detailsSale.cashRegisterId ?? base?.cash_register_id ?? null,
    cashRegisterName:
      detailsSale.cashRegisterName ?? base?.cash_register_name ?? null,
    customerName: detailsSale.customerName ?? base?.customer_name ?? null,
    customerEmail: detailsSale.customerEmail ?? null,
    currencyCode: detailsSale.currencyCode ?? base?.currency_code ?? null,
    hasElectronicInvoice: Boolean(
      detailsSale.hasElectronicInvoice ??
      detailsSale.has_electronic_invoice ??
      false,
    ),
    electronicInvoiceStatus:
      detailsSale.electronicInvoiceStatus ?? detailsSale.fiscal?.status ?? null,
    fiscal_uid: detailsSale.fiscal_uid ?? detailsSale.fiscal?.fiscal_uid ?? null,
    employeeId: detailsSale.employeeId ?? null,
    employeeName: detailsSale.employeeName ?? base?.employee_name ?? null,
    items: Array.isArray(detailsSale.items)
      ? detailsSale.items.map((item: any, index: number) => ({
          id: item.id ?? `${detailsSale.saleId ?? base?.id ?? "sale"}-${index}`,
          name: item.name,
          qty: Number(item.qty ?? item.quantity ?? 0),
          unit_price: Number(item.unit_price ?? 0),
          total:
            item.total ??
            item.line_total ??
            Number(item.unit_price ?? 0) *
              Number(item.qty ?? item.quantity ?? 0),
        }))
      : [],
    error: detailsSale.error ?? null,
  };
}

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
  const { t } = useTranslation("app-sell");
  const { t: tSettings } = useTranslation("settings");
  const formatSalePaymentMethod = (value: "cash" | "card" | "transfer") => {
    if (value === "cash") return t("sidebar.payment.methods.cash");
    if (value === "transfer") return t("sidebar.payment.methods.transfer");
    return t("sidebar.payment.methods.card");
  };
  const formatSaleStatus = (status: string) => {
    if (status === "synced") return t("sidebar.history.status.synced");
    if (status === "completed") return t("sidebar.history.status.completed");
    if (status === "pending") return t("sidebar.history.status.pending");
    if (status === "syncing") return t("sidebar.history.status.syncing");
    if (status === "failed") return t("sidebar.history.status.failed");
    if (status === "canceled") return t("sidebar.history.status.canceled");
    if (status === "returned") return t("sidebar.history.status.returned");
    return status;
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
  const { formatDateTime } = useStoreDateFormatter();
  const formatSaleDateTime = (
    value: string | null | undefined,
    saleTimeZone?: string | null,
  ) =>
    formatDateTimeValue(value, {
      locale: lang,
      timeZone: saleTimeZone ?? activeStore?.timezone ?? null,
    });
  const { addSale, getSales, syncSale, syncPending } = usePOSSales();
  const { getSession } = useCashRegisterStore();
  const [openEditPopoverId, setOpenEditPopoverId] = useState<string | null>(
    null,
  );
  const [editQtyInput, setEditQtyInput] = useState("1");
  const [editPrice, setEditPrice] = useState<number | null>(0);
  const [editHasExplicitDecimalInput, setEditHasExplicitDecimalInput] =
    useState(false);
  const [openSaleModal, setOpenSaleModal] = useState(false);
  const [openSaleSummary, setOpenSaleSummary] = useState(false);
  const [openMobileCart, setOpenMobileCart] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [summaryCountdown, setSummaryCountdown] = useState(10);
  const [saleSummary, setSaleSummary] = useState<{
    total: number;
    change: number;
    method: "cash" | "card";
    items: number;
    invoiceId: number;
    moneyReceived: number;
    receiptType: "none" | "ticket" | "pdf";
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
  const isMobile = useIsMobile();
  const [receiptUiType, setReceiptUiType] = useState<
    "none" | "ticket" | "pdf" | "email"
  >("none");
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
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [statusAction, setStatusAction] = useState<
    "canceled" | "returned" | null
  >(null);
  const [pinValue, setPinValue] = useState("");
  const [historyActionKey, setHistoryActionKey] = useState<string | null>(null);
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
  const getQuantityStep = (item?: CartItem | null) =>
    item?.product_kind === "bulk" ? (item.quantity_step ?? 0.001) : 1;
  const parseEditableQuantity = (value: string, item?: CartItem | null) => {
    if (!item) return null;
    if (item.product_kind === "bulk") {
      return parseStockQuantityInput(value, {
        quantityStep: getQuantityStep(item),
        allowScaledIntegerShortcut: false,
        measureUnitCode: item.measure_unit_code ?? "unit",
        decimalSeparator: currencyConfig.decimalSeparator,
        thousandSeparator: currencyConfig.thousandSeparator,
        explicitDecimal: editHasExplicitDecimalInput,
      });
    }

    const qty = Number(value);
    return Number.isFinite(qty) ? qty : null;
  };
  const isQtyInvalid = (value: string, item?: CartItem | null) => {
    const qty = parseEditableQuantity(value, item);
    return qty === null || qty <= 0 || qty > MAX_QTY;
  };
  const getDisplayQuantity = (item: CartItem) => formatSaleItemQuantity(item);
  const overstocked = (item: (typeof cartItems)[number]) =>
    item.tracks_inventory && item.quantity * item.unit_factor > item.on_hand;

  const selectedRegisterId = selectedRegister?.id;
  const activeStoreId = activeStore?.id;
  const { environment } = useActiveStoreEnvironment(activeStore?.id);
  const cartKey = selectedRegisterId
    ? `${activeStoreId ?? "global"}:${environment}:${selectedRegisterId}`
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
  const totalItems = countSaleItemsQuantity(cartItems);
  const storeCountry = (activeStore as any)?.country ?? "US";
  const canUseElectronicInvoicing =
    supportsElectronicInvoicingByCountry(storeCountry);
  const currencyConfig =
    POS_COUNTRY_CONFIG[storeCountry] ?? POS_COUNTRY_CONFIG.US;
  const currencySymbol = currencyConfig.symbol ?? "$";
  const parsedEditQtyPreview = parseEditableQuantity(
    editQtyInput,
    cartItems.find((item) => item.id === openEditPopoverId) ?? null,
  );
  const lang = useCurrentLocale(i18nConfig) ?? "es";
  const hasBridgeCredentials = hasStoredMposCoreBridgeCredentials();
  const isBridgeConnected = hasBridgeCredentials;
  const resolvedSessionId =
    activeStore && selectedRegister
      ? (getSession(activeStore.id, selectedRegister.id, environment)
          ?.sessionId ?? sessionId)
      : (sessionId ?? null);
  const historyQuery = useSalesHistory({
    storeId: activeStore?.id || "",
    status: "all",
    employee_id: currentEmployee?.id ?? "",
    actor_employee_id: currentEmployee?.id ?? "",
    search: invoiceFilter.trim() || undefined,
    page: 1,
    limit: 50,
    enabled: openHistory && !!activeStore?.id && !!currentEmployee?.id,
  });
  const { status: cashStatus, refresh: refreshCashSession } = usePOSCashSession(
    activeStore?.id,
    selectedRegister?.id,
    environment,
  );
  const mergedSales = useMemo<HistorySaleListItem[]>(() => {
    const remoteSales = (historyQuery.data ?? [])
      .filter((sale) => {
        if (!selectedRegister?.id) return false;
        if (sale.cash_register_id !== selectedRegister.id) return false;
        if (resolvedSessionId && sale.cash_session_id !== resolvedSessionId) {
          return false;
        }
        return true;
      })
      .map<HistorySaleListItem>((sale) => ({
        key: `remote:${sale.sale_id}`,
        source: "remote",
        saleId: sale.sale_id,
        saleNumber: sale.sale_number ?? null,
        invoiceId: sale.sale_number ?? null,
        saleDate: sale.sale_date || sale.created_at,
        saleTimeZone: sale.sale_timezone ?? null,
        createdAt: sale.created_at,
        total: sale.total,
        subtotal: sale.subtotal,
        tax: sale.tax,
        discount: sale.discount,
        moneyReceived: sale.money_received ?? null,
        changeAmount: sale.change_amount ?? null,
        method:
          sale.payment_method === "transfer"
            ? "transfer"
            : sale.payment_method === "card"
              ? "card"
              : "cash",
        receiptType: "pdf",
        isOffline: sale.is_offline,
        status: sale.status,
        cashRegisterId: sale.cash_register_id,
        cashRegisterName: sale.cash_register_name,
        customerName: sale.customer_name,
        customerEmail: sale.customer_email ?? null,
        currencyCode: sale.currency_code,
        hasElectronicInvoice: sale.has_electronic_invoice,
        electronicInvoiceStatus: sale.electronic_invoice_status ?? null,
        fiscal_uid: sale.fiscal_uid ?? null,
        employeeId: null,
        employeeName: sale.employee_name ?? null,
        items: [],
        error: null,
      }));

    const optimisticLocalSales = selectedRegister
      ? getSales(selectedRegister.id, resolvedSessionId)
          .filter((sale) => sale.status !== "synced")
          .map<HistorySaleListItem>((sale) => ({
            key: `local:${sale.id}`,
            source: "local",
            saleId: sale.id,
            saleNumber: sale.invoiceId ?? null,
            invoiceId: sale.invoiceId ?? null,
            saleDate: sale.saleDate || sale.createdAt,
            saleTimeZone: activeStore?.timezone ?? null,
            createdAt: sale.createdAt,
            total: sale.total,
            subtotal: sale.subtotal,
            tax: sale.tax,
            discount: 0,
            moneyReceived: sale.moneyReceived ?? null,
            changeAmount: sale.changeAmount ?? null,
            method: sale.method,
            receiptType: sale.receiptType,
            isOffline: sale.isOffline ?? false,
            status: sale.status,
            cashRegisterId: sale.cashRegisterId,
            cashRegisterName: selectedRegister.name ?? null,
            customerName: sale.customerName ?? null,
            customerEmail: null,
            currencyCode: null,
            hasElectronicInvoice: Boolean(sale.issueElectronicInvoice),
            electronicInvoiceStatus:
              sale.fiscalStatus === "validated"
                ? "validated"
                : (sale.fiscalStatus ?? null),
            fiscal_uid: null,
            employeeId: sale.employeeId ?? null,
            employeeName: sale.employeeName ?? null,
            items: sale.items.map((item, index) => ({
              id: `${sale.id}-${index}`,
              name: item.name,
              qty: item.qty,
              unit_price: item.unit_price,
              total: item.unit_price * item.qty,
            })),
            error: sale.error ?? sale.fiscalError ?? null,
          }))
      : [];

    const remoteKeys = new Set(
      remoteSales.map(
        (sale) => sale.saleNumber ?? sale.invoiceId ?? sale.saleId,
      ),
    );

    const combined = [
      ...optimisticLocalSales.filter(
        (sale) =>
          !remoteKeys.has(sale.saleNumber ?? sale.invoiceId ?? sale.saleId),
      ),
      ...remoteSales,
    ];

    return combined.sort(
      (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime(),
    );
  }, [
    activeStore?.timezone,
    getSales,
    historyQuery.data,
    resolvedSessionId,
    selectedRegister,
  ]);
  const loadingRemote = historyQuery.isLoading;
  const normalizedDetailsSale = useMemo(
    () => normalizeDetailsSale(detailsSale),
    [detailsSale],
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
    String(fiscalProfileQuery.data?.tax_id || "").trim() &&
    String(fiscalProfileQuery.data?.email || "").trim() &&
    String(fiscalProfileQuery.data?.address || "").trim(),
  );
  const isCashClosed = cashStatus === "closed";
  const customerPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).customers;
  const salesPermissions = getRolePermissionPolicy(currentEmployee?.role).sales;
  const canViewCustomers = customerPermissions.view;
  const canCreateCustomer = customerPermissions.create;
  const canViewFullCustomerPII = customerPermissions.viewFullPII;
  const canUndoAction = selectedRegister ? canUndo(selectedRegister.id) : false;
  const isMonthlySalesLimitReached =
    monthlySalesLimit.hasLimit && monthlySalesLimit.reached;
  const isCustomersLimitReached =
    customerLimit.hasLimit && customerLimit.reached;
  const { formatDateOnly } = useStoreDateFormatter();
  const monthlySalesResetDateLabel = useMemo(() => {
    const rawDate = usageData?.month_end;
    if (!rawDate) return null;
    return formatDateOnly(rawDate, { dateStyle: "long" });
  }, [formatDateOnly, usageData?.month_end]);

  const showMonthlySalesLimitToast = () => {
    if (!isMonthlySalesLimitReached) return;
    const resetText = monthlySalesResetDateLabel
      ? t("sidebar.messages.monthlyLimitResetAt", {
          date: monthlySalesResetDateLabel,
        })
      : t("sidebar.messages.monthlyLimitResetNextCycle");
    toast.warning(
      t("sidebar.messages.monthlyLimitReached", {
        used: monthlySalesLimit.used,
        limit: monthlySalesLimit.limit,
        resetText,
      }),
    );
  };
  const showCustomersLimitToast = () => {
    if (!isCustomersLimitReached) return;
    toast.error(
      t("sidebar.messages.customersLimitReached", {
        used: customerLimit.used,
        limit: customerLimit.limit,
      }),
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
    if (
      (!canUseElectronicInvoicing || !hasFiscalCompanyProfile) &&
      issueElectronicInvoice
    ) {
      setIssueElectronicInvoice(false);
    }
  }, [
    canUseElectronicInvoicing,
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

  useEffect(() => {
    if (!isBridgeConnected && receiptUiType === "ticket") {
      setReceiptUiType("none");
      setReceiptType("none");
    }
  }, [isBridgeConnected, receiptUiType, setReceiptType]);

  const openEditPopover = (item: (typeof cartItems)[number]) => {
    setOpenEditPopoverId(item.id);
    if (item.product_kind === "bulk") {
      const initialValue = formatBulkEditInitialValue(item.quantity, {
        locale: currencyConfig.locale,
        decimalSeparator: currencyConfig.decimalSeparator,
        thousandSeparator: currencyConfig.thousandSeparator,
        measureUnitCode: item.measure_unit_code ?? "unit",
      });
      setEditQtyInput(initialValue.value);
      setEditHasExplicitDecimalInput(initialValue.explicitDecimal);
    } else {
      setEditQtyInput(getDisplayQuantity(item));
      setEditHasExplicitDecimalInput(false);
    }
    setEditPrice(item.price);
  };

  const applyQuantity = (itemId: string, value: number) => {
    if (!selectedRegister) return;
    const currentItem = cartItems.find((item) => item.id === itemId);
    const minimum = currentItem?.min_quantity ?? 0;
    const safe = Math.max(minimum, Math.min(MAX_QTY, value));
    updateQuantity(selectedRegister.id, itemId, safe);
  };

  const saveEdit = () => {
    if (!selectedRegister || !openEditPopoverId) return;
    const editingItem =
      cartItems.find((item) => item.id === openEditPopoverId) ?? null;
    const qty =
      editingItem?.id === openEditPopoverId
        ? parsedEditQtyPreview
        : parseEditableQuantity(editQtyInput, editingItem);
    const price = editPrice ?? Number.NaN;
    if (isQtyInvalid(editQtyInput, editingItem) || qty === null) return;
    if (!Number.isFinite(price) || price < 0) return;
    updateQuantity(selectedRegister.id, openEditPopoverId, qty);
    updatePrice(selectedRegister.id, openEditPopoverId, price);
    setOpenEditPopoverId(null);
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
      toast.error(t("sidebar.messages.cannotSelectInactiveCustomer"));
      return;
    }
    setSelectedCustomer(customer);
    setActiveTab("checkout");
  };

  const handleConfirmSale = () => {
    if (!selectedRegister || cartItems.length === 0 || !activeStore) return;
    if (!resolvedSessionId) {
      toast.error(t("sidebar.messages.openRegisterToCharge"));
      return;
    }
    if (method === "cash" && received === null) {
      toast.error(t("sidebar.messages.enterReceivedAmount"));
      return;
    }
    const receivedValue = received ?? 0;
    if (method === "cash" && receivedValue < totalValue) {
      toast.error(t("sidebar.messages.insufficientAmount"));
      return;
    }
    if (selectedCustomer && !selectedCustomer.is_active) {
      toast.error(t("sidebar.messages.cannotChargeInactiveCustomer"));
      return;
    }
    if (issueElectronicInvoice && !canUseElectronicInvoicing) {
      setIssueElectronicInvoice(false);
      return;
    }
    if (issueElectronicInvoice && !selectedCustomer) {
      toast.error(t("sidebar.messages.selectCustomerForElectronicInvoice"));
      setActiveTab("customers");
      return;
    }
    if (issueElectronicInvoice && !hasFiscalCompanyProfile) {
      toast.error(t("sidebar.messages.storeFiscalProfileMissing"));
      return;
    }
    if (issueElectronicInvoice && !selectedCustomer?.is_fiscal_complete) {
      toast.error(t("sidebar.messages.customerFiscalProfileMissing"));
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
    const saleTimeZone = activeStore?.timezone ?? null;
    const invoiceId = generateInvoiceId();

    const items = cartItems.map((item) => ({
      product_id: item.product_id,
      presentation_id: item.presentation_id,
      qty: item.quantity,
      unit_price: item.price,
      discount: 0,
      tax: item.price * (item.tax / 100) * item.quantity,
      name: item.name,
      measure_unit_code:
        item.measure_unit_code ?? (item.product_kind === "bulk" ? null : "unit"),
    }));

    // Capture values needed for background tasks before clearing state
    const capturedCartItems = [...cartItems];
    const capturedCustomerEmail = selectedCustomer?.email ?? null;
    const capturedCustomerName = selectedCustomer?.full_name ?? null;
    const capturedReceiptUiType = receiptUiType;
    const capturedPaymentUiMethod = paymentUiMethod;
    const capturedStoreName = activeStore.name || t("sidebar.header.sale");
    const capturedStoreLogoUrl = activeStore.logo_url ?? null;
    const capturedStoreAddress =
      (activeStore as { address?: string | null }).address ?? null;
    const capturedStorePhone =
      (activeStore as { phone?: string | null }).phone ?? null;
    const capturedCashierName = currentEmployee?.full_name ?? null;
    const capturedRegisterName = selectedRegister.name || null;
    const capturedRegisterId = selectedRegister.id;
    const capturedStoreId = activeStore.id;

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
      issueElectronicInvoice:
        canUseElectronicInvoicing && issueElectronicInvoice,
      items,
      moneyReceived,
      changeAmount,
      isOffline,
      saleDate,
      saleTimeZone,
      optimisticSaleCountApplied: true,
    });

    // 1. Save sale locally (synchronous, instant)
    addSale(sale);

    // 2. Optimistic UI update
    applyOptimisticSaleToStoreBusinessOverview(
      activeStore.id,
      environment,
      sale.saleDate,
    );

    // 3. Update billing usage locally
    if (usageData) {
      setBillingUsage({
        ...usageData,
        usage: {
          ...usageData.usage,
          sales_per_month: usageData.usage.sales_per_month + 1,
        },
      });
    }

    // 4. Show confirmation immediately (critical for POS UX)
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
    setSummaryCountdown(10);
    setOpenSaleSummary(true);
    clearCart(selectedRegister.id);
    setOpenSaleModal(false);
    setReceived(null);
    setSelectedCustomer(null);
    resetUndo(selectedRegister.id);
    onSaleComplete?.();

    // 5. Background tasks (non-blocking) - PDF, ticket, email, sync
    void (async () => {
      // Invalidate queries in background
      queryClient.invalidateQueries({
        queryKey: ["sales-history", capturedStoreId, environment],
      });
      queryClient.invalidateQueries({
        queryKey: ["stock-movements", capturedStoreId, environment],
      });

      // Generate PDF receipt in background
      if (capturedReceiptUiType === "pdf") {
        try {
          await downloadSalePdf({
            saleId: sale.id,
            invoiceId: sale.invoiceId ?? null,
            format: "a4",
            storeName: capturedStoreName,
            createdAt: sale.saleDate || new Date().toISOString(),
            locale: lang,
            timeZone: sale.saleTimeZone ?? activeStore?.timezone ?? null,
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
          toast.error(t("sidebar.messages.pdfGenerationError"));
        }
      }

      // Print ticket receipt in background
      if (capturedReceiptUiType === "ticket") {
        try {
          if (!isBridgeConnected) {
            toast.error(tSettings("agent-card.repair_required"));
            return;
          }

          const storeLogoDataUrl =
            await toDataUrlFromImageUrl(capturedStoreLogoUrl);

          const receiptDocument = buildBridgeReceiptDocument({
            sale,
            cartItems: capturedCartItems,
            storeName: capturedStoreName,
            storeLogoDataUrl,
            storeAddress: capturedStoreAddress,
            storePhone: capturedStorePhone,
            storeCountry,
            cashierName: capturedCashierName,
            cashRegisterName: capturedRegisterName,
            customerName: capturedCustomerName,
            currencyCode: POS_COUNTRY_CONFIG[storeCountry]?.currency ?? "USD",
            language: lang,
            timeZone: sale.saleTimeZone ?? activeStore?.timezone ?? null,
            receiptPreferences: getStoredMposCoreReceiptPreferences(),
            labels: {
              saleNumber: t("sidebar.receipt.ticket.saleNumber"),
              date: t("sidebar.receipt.ticket.date"),
              customer: t("sidebar.receipt.ticket.customer"),
              cashier: t("sidebar.receipt.ticket.cashier"),
              register: t("sidebar.receipt.ticket.register"),
              address: t("sidebar.receipt.ticket.address"),
              phone: t("sidebar.receipt.ticket.phone"),
              subtotal: t("sidebar.receipt.ticket.subtotal"),
              tax: t("sidebar.receipt.ticket.tax"),
              total: t("sidebar.receipt.ticket.total"),
              thankYou: t("sidebar.receipt.ticket.thankYou"),
              poweredBy: t("sidebar.receipt.ticket.poweredBy"),
            },
          });

          await getDefaultMposCoreClient().printBridgeReceipt(receiptDocument);
          toast.success(t("sidebar.messages.bridgeReceiptPrinted"));
        } catch (error) {
          toast.error(getMposCoreErrorDisplayMessage(error, tSettings));
        }
      }

      // Send email receipt in background
      if (capturedReceiptUiType === "email" && capturedCustomerEmail) {
        const paymentMethodLabel = formatSalePaymentMethod(
          capturedPaymentUiMethod,
        );
        try {
          await sendInvoiceByEmailAction({
            storeId: capturedStoreId,
            lang,
            toEmail: capturedCustomerEmail,
            documentId: String(invoiceId),
            customerName: capturedCustomerName,
            saleNumber: invoiceId,
            totalAmount: totalValue,
            issuedAt: saleDate,
            paymentMethod: paymentMethodLabel,
            itemsQuantity: totalItems,
            subtotal: subtotalValue,
            taxAmount: taxValue,
            discountAmount: 0,
            employeeName: capturedCashierName,
            cashRegisterName: capturedRegisterName,
            timeZone: sale.saleTimeZone ?? activeStore?.timezone ?? null,
          });
          toast.success(t("sidebar.messages.invoiceSentByEmail"));
        } catch (error: any) {
          toast.error(error?.message || t("sidebar.messages.emailSendError"));
        }
      }

      // Sync sale to server in background
      syncSale(sale.id);
      syncPending(capturedRegisterId);
    })();
  };

  const fetchRemoteSales = async () => {
    await historyQuery.refetch();
  };

  const openSaleDetails = async (sale: HistorySaleListItem) => {
    if (!activeStore?.id || !currentEmployee?.id) {
      toast.error(t("sidebar.messages.missingContext"));
      return;
    }

    setDetailsSale(createHistoryDetailPlaceholder(sale));
    setOpenDetails(true);
    setOpenHistory(false);
    setLoadingDetails(true);

    try {
      const result = await getSaleByIdOrNumberAction({
        store_id: activeStore.id,
        environment,
        actor_employee_id: currentEmployee.id,
        sale_id: sale.source === "remote" ? sale.saleId : null,
        sale_number: sale.saleNumber ?? sale.invoiceId ?? null,
      });

      if (result.error) {
        toast.error(result.error.message);
        return;
      }

      if (!result.data?.found) {
        toast.error(t("sidebar.messages.saleDetailNotFound"));
        return;
      }

      const detail = result.data as HistorySaleDetailPayload;
      setDetailsSale({
        ...sale,
        saleId: detail.sale.id,
        saleNumber: detail.sale.sale_number,
        invoiceId:
          detail.fiscal?.invoice_number != null
            ? Number(detail.fiscal.invoice_number) || sale.invoiceId
            : sale.invoiceId,
        saleDate: detail.sale.sale_date || detail.sale.created_at,
        saleTimeZone: detail.sale.sale_timezone ?? null,
        createdAt: detail.sale.created_at,
        total: detail.sale.grand_total,
        subtotal: detail.sale.subtotal,
        tax: detail.sale.tax_total,
        discount: detail.sale.discount_total,
        moneyReceived: detail.sale.money_received,
        changeAmount: detail.sale.change_amount,
        method:
          detail.sale.payment_method === "transfer"
            ? "transfer"
            : detail.sale.payment_method === "card"
              ? "card"
              : "cash",
        isOffline: detail.sale.is_offline,
        status: detail.sale.status,
        cashRegisterId: detail.sale.cash_register_id,
        cashRegisterName: detail.sale.cash_register_name,
        customerName: detail.sale.customer_name,
        hasElectronicInvoice: detail.has_electronic_invoice,
        electronicInvoiceStatus: detail.fiscal?.status ?? null,
        fiscal_uid: detail.fiscal?.fiscal_uid ?? null,
        employeeName: detail.sale.employee_name,
        items: detail.items.map((item) => ({
          id: item.id,
          name: item.name,
          qty: item.quantity,
          unit_price: item.unit_price,
          total:
            item.line_total ??
            item.unit_price * item.quantity -
              item.discount_amount +
              item.tax_amount,
        })),
      });
    } catch {
      toast.error(t("sidebar.messages.saleDetailLoadError"));
    } finally {
      setLoadingDetails(false);
    }
  };

  const getInvoiceBySale = async (saleId: string) => {
    if (!activeStore?.id) return null;

    const result = await getElectronicInvoicesAction({
      storeId: activeStore.id,
      saleId,
      limit: 1,
      offset: 0,
      environment,
      provider: "factus",
      status: null,
      search: null,
      dateFrom: null,
      dateTo: null,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    return (result.data?.[0] ?? null) as ElectronicInvoiceRow | null;
  };

  const runHistoryAction = async (
    sale: (typeof mergedSales)[number],
    action: () => Promise<void>,
  ) => {
    setHistoryActionKey(`${sale.key}`);
    try {
      await action();
    } finally {
      setHistoryActionKey(null);
    }
  };

  const handleElectronicInvoiceDownload = async (
    sale: (typeof mergedSales)[number],
    format: "pdf" | "xml",
  ) => {
    await runHistoryAction(sale, async () => {
      const invoice = await getInvoiceBySale(sale.saleId);
      if (!invoice?.invoice_number) {
        toast.error(t("sidebar.messages.invoiceMissingNumber"));
        return;
      }

      if (format === "pdf") {
        const [invoiceDetailResult, fiscalProfileResult] = await Promise.all([
          getElectronicInvoiceDetailAction({
            storeId: activeStore?.id || "",
            environment: invoice.environment,
            invoiceNumber: invoice.invoice_number,
          }),
          getStoreFiscalProfileAction(activeStore?.id || ""),
        ]);

        await buildDianInvoicePdfFromFactus({
          factusPayload: invoiceDetailResult.data,
          fallbackInvoiceNumber: invoice.invoice_number || "",
          fallbackSaleNumber: invoice.sale_number ?? sale.saleNumber ?? null,
          fallbackCustomerName:
            invoice.customer_name || sale.customerName || null,
          fallbackCustomerDocument: invoice.customer_document || null,
          fallbackCompanyName: fiscalProfileResult.data?.legal_name || null,
          fallbackCompanyNit: fiscalProfileResult.data?.tax_id || null,
          fallbackCompanyDv: null,
          fallbackCompanyPhone: fiscalProfileResult.data?.phone || null,
          fallbackCompanyEmail: fiscalProfileResult.data?.email || null,
          fallbackCompanyAddress: fiscalProfileResult.data?.address || null,
          locale: lang,
          timeZone:
            invoice.sale_timezone ??
            sale.saleTimeZone ??
            activeStore?.timezone ??
            null,
        });
        toast.success(t("sidebar.messages.invoicePdfDownloaded"));
        return;
      }

      const file = await downloadElectronicInvoiceDocumentAction({
        storeId: activeStore?.id || "",
        environment: invoice.environment,
        invoiceNumber: invoice.invoice_number,
        format,
      });

      downloadBase64File(
        file.base64Content,
        file.fileName || `factura-${invoice.invoice_number}.xml`,
        file.mimeType || "application/xml",
      );
      toast.success(t("sidebar.messages.invoiceXmlDownloaded"));
    });
  };

  const handleOpenDian = async (sale: (typeof mergedSales)[number]) => {
    await runHistoryAction(sale, async () => {
      const invoice = await getInvoiceBySale(sale.saleId);
      const cufe = invoice?.fiscal_uid || sale.fiscal_uid;
      if (!cufe) {
        toast.error(t("sidebar.messages.invoiceMissingCufe"));
        return;
      }

      const dianUrl = buildDianDocumentUrl(cufe, invoice?.environment);
      window.open(dianUrl, "_blank", "noopener,noreferrer");
    });
  };

  const handleSendHistoryEmail = async (sale: (typeof mergedSales)[number]) => {
    const toEmail = sale.customerEmail;
    if (!toEmail) return;

    await runHistoryAction(sale, async () => {
      const invoice = sale.hasElectronicInvoice
        ? await getInvoiceBySale(sale.saleId)
        : null;
      const documentId = String(
        invoice?.fiscal_uid || sale.fiscal_uid || sale.saleNumber || sale.invoiceId || "",
      );

      if (!documentId) {
        toast.error(t("sidebar.messages.missingInvoiceIdentifier"));
        return;
      }

      await sendInvoiceByEmailAction({
        storeId: activeStore?.id || "",
        lang,
        toEmail,
        documentId,
        customerName: sale.customerName || null,
        saleNumber: sale.saleNumber ?? sale.invoiceId ?? null,
        invoiceNumber: invoice?.invoice_number || null,
        totalAmount: sale.total,
        issuedAt: sale.saleDate,
        paymentMethod: formatSalePaymentMethod(
          (sale.method ?? "cash") as "cash" | "card" | "transfer",
        ),
        itemsQuantity:
          sale.items?.reduce((acc, item) => acc + item.qty, 0) ?? 0,
        subtotal: sale.subtotal ?? 0,
        taxAmount: sale.tax ?? 0,
        discountAmount: 0,
        employeeName: sale.employeeName ?? null,
        cashRegisterName: sale.cashRegisterName ?? null,
        timeZone: sale.saleTimeZone ?? activeStore?.timezone ?? null,
      });

      toast.success(t("sidebar.messages.invoiceSentByEmail"));
    });
  };

  const openStatusAction = (
    sale: (typeof mergedSales)[number],
    action: "canceled" | "returned",
  ) => {
    setDetailsSale(sale);
    setStatusAction(action);
  };

  const handleUpdateStatus = async () => {
    if (!detailsSale || !activeStore || !statusAction) {
      return;
    }
    if (statusAction === "canceled" && !salesPermissions.cancel) {
      toast.error(t("sidebar.messages.noCancelPermission"));
      return;
    }
    if (statusAction === "returned" && !salesPermissions.refund) {
      toast.error(t("sidebar.messages.noRefundPermission"));
      return;
    }
    const requirePin = !!activeStore.requieres_pin_cash_register;
    const pin = requirePin ? Number(pinValue) : null;
    if (requirePin && (!pinValue || pinValue.length < 4)) {
      toast.error(t("sidebar.messages.pinRequired"));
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
      cash_register_id:
        detailsSale.cashRegisterId ?? selectedRegister?.id ?? null,
      pin,
    });

    if (error) {
      toast.error(error);
      await historyQuery.refetch();
      return;
    }

    toast.success(t("sidebar.messages.statusUpdated"));
    setStatusAction(null);
    setPinValue("");
    await historyQuery.refetch();
  };

  const paymentOptions: Array<{
    value: "cash" | "card" | "transfer";
    label: string;
    icon: typeof IconCash;
  }> = [
    { value: "cash", label: t("sidebar.payment.methods.cash"), icon: IconCash },
    {
      value: "card",
      label: t("sidebar.payment.methods.card"),
      icon: IconCreditCard,
    },
    {
      value: "transfer",
      label: t("sidebar.payment.methods.transfer"),
      icon: IconArrowsLeftRight,
    },
  ];

  return (
    <>
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/85">
        <div className="grid grid-cols-[1fr_auto] gap-2 p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="h-12 justify-between border"
            onClick={() => setOpenMobileCart(true)}
          >
            <span className="truncate">
              {isCashClosed
                ? t("sidebar.actions.openRegister")
                : t("sidebar.summary.products")}
            </span>
            <span className="tabular-nums text-muted-foreground">
              {isCashClosed ? selectedRegister?.name || "POS" : totalItems}
            </span>
          </Button>

          <Button
            variant="default"
            size="lg"
            className={cn(
              "h-12 min-w-36 cursor-pointer",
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
            disabled={isCashClosed ? !selectedRegister : !canSell}
          >
            {isCashClosed ? (
              t("sidebar.actions.openRegister")
            ) : (
              <>
                {t("sidebar.actions.charge")}
                <span className="ml-2 tabular-nums">
                  {currencySymbol}
                  {totalValue.toLocaleString()}
                </span>
              </>
            )}
          </Button>
        </div>
      </div>

      {isMobile && (
        <Sheet open={openMobileCart} onOpenChange={setOpenMobileCart}>
          <SheetContent
            side="bottom"
            className="h-[85svh] rounded-t-2xl px-0 pb-0 md:hidden"
          >
            <SheetHeader className="px-4 pb-0">
              <SheetTitle>
                {isCashClosed
                  ? t("sidebar.header.cashClosed")
                  : t("sidebar.header.sale")}
              </SheetTitle>
              <SheetDescription>
                {isCashClosed
                  ? (currentEmployee?.full_name ??
                    t("sidebar.header.currentEmployee"))
                  : selectedCustomer
                    ? selectedCustomer.full_name
                    : t("sidebar.header.finalCustomer")}
              </SheetDescription>
            </SheetHeader>

            <Tabs
              value={isCashClosed ? "checkout" : activeTab}
              onValueChange={setActiveTab}
              className="flex h-full min-h-0 flex-col gap-0"
            >
              <div className="px-4 pt-2">
                <TabsList variant="line" className="w-fit p-0 grid grid-cols-2">
                  <TabsTrigger
                    className="cursor-pointer pb-0"
                    value="checkout"
                    disabled={isCashClosed}
                  >
                    {t("sidebar.tabs.checkout")}
                  </TabsTrigger>
                  <TabsTrigger
                    className="cursor-pointer pb-0"
                    value="customers"
                    disabled={isCashClosed || !canViewCustomers}
                  >
                    {t("sidebar.tabs.customers")}
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent
                value="checkout"
                className="mt-0 flex min-h-0 flex-1 flex-col"
              >
                <div className="flex-1 overflow-y-auto px-4">
                  {isCashClosed ? (
                    <Text
                      asChild
                      variant="muted"
                      className="flex h-full min-h-60 items-center justify-center py-8 text-center"
                    >
                      <div>
                        {t("sidebar.empty.openRegisterLine1")}
                        <br />
                        {t("sidebar.empty.openRegisterLine2")}
                      </div>
                    </Text>
                  ) : cartItems.length === 0 ? (
                    <Text
                      asChild
                      variant="muted"
                      className="flex h-full min-h-60 items-center justify-center py-8 text-center"
                    >
                      <div>{t("sidebar.empty.addProduct")}</div>
                    </Text>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {cartItems.map((item) => (
                        <div
                          key={`mobile-${item.id}`}
                          className="flex items-center gap-3 py-3"
                        >
                          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-muted">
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
                          <div className="min-w-0 flex-1">
                            <CartItemNameDisplay item={item} currencySymbol={currencySymbol} />
                            <Text asChild variant="caption">
                              <p>
                                {getCartItemNameParts(item) && (
                                  <span>{truncate(getCartItemNameParts(item)!.parent, 10)} · </span>
                                )}
                                {getCartItemPricePrefix(item) ?? ""}
                                {getCartItemPricePrefix(item) ? " · " : ""}
                                {currencySymbol}
                                {item.price.toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </p>
                            </Text>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="secondary"
                              size="icon"
                              className="h-8 w-8 shadow-none"
                              onClick={() =>
                                updateQuantity(
                                  selectedRegister?.id ?? "",
                                  item.id,
                                  item.quantity - getQuantityStep(item),
                                )
                              }
                            >
                              <IconMinus className="size-3!" />
                            </Button>
                            <span className="min-w-14 text-center text-sm tabular-nums">
                              {getDisplayQuantity(item)}
                            </span>
                            <Button
                              variant="secondary"
                              size="icon"
                              className="h-8 w-8 shadow-none"
                              onClick={() =>
                                updateQuantity(
                                  selectedRegister?.id ?? "",
                                  item.id,
                                  item.quantity + getQuantityStep(item),
                                )
                              }
                            >
                              <IconPlus className="size-3!" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <SheetFooter className="border-t px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4">
                  {!isCashClosed && (
                    <div className="w-full space-y-3">
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <Text asChild variant="muted">
                            <span>{t("sidebar.summary.products")}</span>
                          </Text>
                          <span>{totalItems}</span>
                        </div>
                        <div className="flex justify-between">
                          <Text asChild variant="muted">
                            <span>{t("sidebar.summary.total")}</span>
                          </Text>
                          <span className="font-semibold">
                            {currencySymbol}
                            {totalValue.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="default"
                        size="lg"
                        className="w-full bg-blue-700 text-white hover:bg-blue-700/80"
                        onClick={() => {
                          setOpenMobileCart(false);
                          if (isMonthlySalesLimitReached) {
                            showMonthlySalesLimitToast();
                            return;
                          }
                          setOpenSaleModal(true);
                        }}
                        disabled={!canSell}
                      >
                        {t("sidebar.actions.charge")}
                      </Button>
                    </div>
                  )}
                </SheetFooter>
              </TabsContent>

              {!isCashClosed && canViewCustomers && (
                <TabsContent
                  value="customers"
                  className="mt-0 flex min-h-0 flex-1 flex-col"
                >
                  <div className="border-b px-4 py-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <InputGroup>
                        <InputGroupInput
                          placeholder={t("sidebar.customers.searchPlaceholder")}
                          value={customerSearch}
                          onChange={(event) =>
                            setCustomerSearch(event.target.value)
                          }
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
                        aria-label={t("sidebar.customers.create")}
                        disabled={!canCreateCustomer || isCustomersLimitReached}
                      >
                        <IconUserPlus className="size-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {customersLoading ? (
                      <div className="p-4 space-y-2">
                        {[0, 1, 2, 3].map((index) => (
                          <Skeleton
                            key={`mobile-customer-${index}`}
                            className="h-14 w-full"
                          />
                        ))}
                      </div>
                    ) : customers.length === 0 ? (
                      <Text asChild variant="muted" className="p-6 text-center">
                        <div>{t("sidebar.customers.empty")}</div>
                      </Text>
                    ) : (
                      <div className="divide-y">
                        {customers.map((customer) => (
                          <div
                            key={`mobile-customer-${customer.id}`}
                            role="button"
                            tabIndex={0}
                            className={cn(
                              "w-full cursor-pointer p-4 text-left transition-colors hover:bg-muted/50",
                              selectedCustomer?.id === customer.id &&
                                "bg-muted",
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
                                <Text
                                  asChild
                                  weight="medium"
                                  className="truncate"
                                >
                                  <div>{customer.full_name}</div>
                                </Text>
                                <Text
                                  asChild
                                  variant="caption"
                                  className="truncate"
                                >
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
                                  {t("sidebar.actions.remove")}
                                </Button>
                              ) : (
                                <span className="size-4" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </SheetContent>
        </Sheet>
      )}

      <Sidebar
        side="right"
        className="sticky top-0 hidden h-svh border-l lg:flex transition-shadow"
      >
        <SidebarHeader className="border-b pb-0.75 h-32 flex flex-col justify-between px-4">
          <div className="flex items-center justify-between">
            <div>
              <SectionTitle>
                {isCashClosed
                  ? t("sidebar.header.cashClosed")
                  : t("sidebar.header.sale")}
              </SectionTitle>
              <Text variant="caption">
                {isCashClosed
                  ? (currentEmployee?.full_name ??
                    t("sidebar.header.currentEmployee"))
                  : selectedCustomer
                    ? selectedCustomer.full_name
                    : t("sidebar.header.finalCustomer")}
              </Text>
            </div>

            <div className="flex">
              {selectedCustomer && (
                <Button
                  size="icon-lg"
                  className="text-muted-foreground cursor-pointer"
                  variant="ghost"
                  onClick={clearSelectedCustomer}
                  aria-label={t("sidebar.aria.removeSelectedCustomer")}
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
                {t("sidebar.tabs.checkout")}
              </TabsTrigger>
              <TabsTrigger
                className="cursor-pointer pb-0"
                value="customers"
                disabled={isCashClosed || !canViewCustomers}
              >
                {t("sidebar.tabs.customers")}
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
                      {t("sidebar.empty.openRegisterLine1")}
                      <br />
                      {t("sidebar.empty.openRegisterLine2")}
                    </div>
                  </Text>
                ) : cartItems.length === 0 ? (
                  <Text
                    asChild
                    variant="muted"
                    className="p-6 flex-1 flex items-center justify-center h-full text-center"
                  >
                    <div>{t("sidebar.empty.addProduct")}</div>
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
                        <CartItemNameDisplay item={item} currencySymbol={currencySymbol} />
                        <div className="flex items-center gap-2">
                          <Text asChild variant="caption">
                            <p>
                              {getCartItemNameParts(item) && (
                                <span>{truncate(getCartItemNameParts(item)!.parent, 10)} · </span>
                              )}
                              {getCartItemPricePrefix(item) ?? ""}
                              {getCartItemPricePrefix(item) ? " · " : ""}
                              $
                              {item.price.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </Text>
                          {overstocked(item) && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                              {t("sidebar.cart.overstock")}
                            </span>
                          )}
                        </div>
                      </div>
                      <Popover
                        open={openEditPopoverId === item.id}
                        onOpenChange={(open) => {
                          if (open) {
                            openEditPopover(item);
                            return;
                          }
                          setOpenEditPopoverId((current) =>
                            current === item.id ? null : current,
                          );
                        }}
                      >
                        <div className="flex items-center gap-1">
                          {item.product_kind !== "bulk" ? (
                            <Button
                              variant="secondary"
                              size="icon"
                              className="h-7 w-7 cursor-pointer shadow-none text-muted-foreground"
                              onClick={() =>
                                updateQuantity(
                                  selectedRegister?.id ?? "",
                                  item.id,
                                  item.quantity - getQuantityStep(item),
                                )
                              }
                            >
                              <IconMinus className="size-3!" />
                            </Button>
                          ) : null}
                          <button
                            type="button"
                            className={cn(
                              "inline-flex h-7 min-w-12 items-center justify-center rounded-md px-2 text-sm tabular-nums transition-colors",
                              "cursor-pointer hover:bg-muted",
                              openEditPopoverId === item.id && "bg-muted",
                            )}
                            onDoubleClick={() => openEditPopover(item)}
                          >
                            {getDisplayQuantity(item)}
                          </button>
                          {item.product_kind !== "bulk" ? (
                            <Button
                              variant="secondary"
                              size="icon"
                              className="h-7 w-7 cursor-pointer text-muted-foreground shadow-none"
                              onClick={() =>
                                updateQuantity(
                                  selectedRegister?.id ?? "",
                                  item.id,
                                  item.quantity + getQuantityStep(item),
                                )
                              }
                            >
                              <IconPlus className="size-3!" />
                            </Button>
                          ) : null}
                        </div>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 shadow-none w-7 text-muted-foreground"
                          >
                            <IconPencil className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-80">
                          <div className="grid gap-4">
                            <div className="space-y-2">
                              <h4 className="leading-none font-medium">
                                {t("sidebar.editItem.title", {
                                  product: item.name,
                                })}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                {t("sidebar.editItem.description", {
                                  product: item.name,
                                })}
                              </p>
                            </div>
                            <div className="grid gap-3">
                              <div className="grid grid-cols-3 items-center gap-4">
                                <Label htmlFor={`edit-qty-${item.id}`}>
                                  {t("sidebar.editItem.quantity")}
                                </Label>
                                <div className="col-span-2">
                                  {item.product_kind === "bulk" ? (
                                    <InputGroup>
                                      <InputGroupAddon>
                                        <InputGroupText>
                                          {item.inventory_unit_label ||
                                            t("sidebar.editItem.defaultUnit")}
                                        </InputGroupText>
                                      </InputGroupAddon>
                                      <InputGroupInput
                                        id={`edit-qty-${item.id}`}
                                        value={editQtyInput}
                                        inputMode="decimal"
                                        placeholder="0"
                                        className={cn(
                                          "h-8",
                                          isQtyInvalid(editQtyInput, item) &&
                                            "border-destructive",
                                        )}
                                        aria-invalid={isQtyInvalid(
                                          editQtyInput,
                                          item,
                                        )}
                                        onChange={(event) => {
                                          const nextValue = event.target.value;
                                          const compact = nextValue.replace(
                                            /\s+/g,
                                            "",
                                          );
                                          if (!/^[\d.,]*$/.test(compact))
                                            return;

                                          const digitCount = compact.replace(
                                            /\D/g,
                                            "",
                                          ).length;
                                          if (digitCount > 12) return;

                                          const formattedValue =
                                            formatStockQuantityInput(
                                              nextValue,
                                              {
                                                decimalSeparator:
                                                  currencyConfig.decimalSeparator,
                                                thousandSeparator:
                                                  currencyConfig.thousandSeparator,
                                                maxDecimals:
                                                  MAX_STOCK_QTY_DECIMALS,
                                                measureUnitCode:
                                                  item.measure_unit_code ??
                                                  "unit",
                                                explicitDecimal:
                                                  editHasExplicitDecimalInput,
                                              },
                                            );

                                          setEditQtyInput(formattedValue);
                                          if (
                                            editHasExplicitDecimalInput &&
                                            !formattedValue.includes(
                                              currencyConfig.decimalSeparator,
                                            )
                                          ) {
                                            setEditHasExplicitDecimalInput(
                                              false,
                                            );
                                          }
                                        }}
                                        onKeyDown={(event) => {
                                          if (
                                            event.key ===
                                              currencyConfig.decimalSeparator ||
                                            event.key === "." ||
                                            event.key === ","
                                          ) {
                                            setEditHasExplicitDecimalInput(
                                              true,
                                            );
                                          }

                                          if (event.key === "Enter") {
                                            event.preventDefault();
                                            saveEdit();
                                          }
                                        }}
                                      />
                                    </InputGroup>
                                  ) : (
                                    <Input
                                      id={`edit-qty-${item.id}`}
                                      type="number"
                                      min={item.min_quantity ?? 1}
                                      step={getQuantityStep(item)}
                                      max={MAX_QTY}
                                      value={editQtyInput}
                                      onChange={(event) =>
                                        setEditQtyInput(event.target.value)
                                      }
                                      onKeyDown={(event) => {
                                        if (event.key === "Enter") {
                                          event.preventDefault();
                                          saveEdit();
                                        }
                                      }}
                                      className={cn(
                                        "h-10",
                                        isQtyInvalid(editQtyInput, item) &&
                                          "border-destructive",
                                      )}
                                    />
                                  )}
                                </div>
                              </div>
                              <div className="grid grid-cols-3 items-center gap-4">
                                <Label htmlFor={`edit-price-${item.id}`}>
                                  {t("sidebar.editItem.price")}
                                </Label>
                                <div className="col-span-2">
                                  <CurrencyField
                                    label={t("sidebar.editItem.price")}
                                    hasForm={false}
                                    config={currencyConfig}
                                    value={editPrice}
                                    onChange={setEditPrice}
                                  />
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {item.product_kind === "bulk"
                                  ? t("sidebar.editItem.bulkHelp", {
                                      unit:
                                        item.inventory_unit_label ||
                                        t("sidebar.editItem.defaultUnit"),
                                      example: formatStockQuantity(
                                        Number(
                                          getStockQuantityInputExample(
                                            item.measure_unit_code ?? "unit",
                                          ),
                                        ),
                                        currencyConfig.locale,
                                      ),
                                    })
                                  : t("sidebar.editItem.maxUnits", {
                                      max: MAX_QTY,
                                    })}
                              </p>
                              {item.product_kind === "bulk" &&
                              parsedEditQtyPreview !== null ? (
                                <p className="text-xs font-medium text-primary">
                                  {t("sidebar.editItem.bulkPreview", {
                                    value: formatStockQuantity(
                                      parsedEditQtyPreview,
                                      currencyConfig.locale,
                                    ),
                                    unit:
                                      item.inventory_unit_label ||
                                      t("sidebar.editItem.defaultUnit"),
                                  })}
                                </p>
                              ) : null}
                              <div className="flex justify-end gap-2 pt-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setOpenEditPopoverId(null)}
                                >
                                  {t("actions.cancel")}
                                </Button>
                                <Button size="sm" onClick={saveEdit}>
                                  {t("actions.save")}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shadow-none text-destructive"
                          >
                            <IconTrash className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              {t("sidebar.removeItem.title", {
                                product: item.name,
                              })}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              {t("sidebar.removeItem.description", {
                                product: item.name,
                              })}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>
                              {t("actions.cancel")}
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                removeItem(selectedRegister?.id ?? "", item.id)
                              }
                            >
                              {t("sidebar.removeItem.confirm")}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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
                      <span>{t("sidebar.summary.products")}</span>
                    </Text>
                    <Text asChild>
                      <span>{totalItems}</span>
                    </Text>
                  </div>

                  <div className="flex justify-between">
                    <Text asChild variant="muted">
                      <span>{t("sidebar.summary.subtotal")}</span>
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
                      <span>{t("sidebar.summary.tax")}</span>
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
                      <span>{t("sidebar.summary.discount")}</span>
                    </Text>
                    <Text asChild>
                      <span>$0.00</span>
                    </Text>
                  </div>

                  <div className="border-t border-dashed" />

                  <div className="flex justify-between text-xl font-bold">
                    <Text asChild weight="semibold" className="text-xl">
                      <span>{t("sidebar.summary.total")}</span>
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
                  !isCashClosed &&
                    "bg-blue-700 text-white hover:bg-blue-700/80",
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
                disabled={isCashClosed ? !selectedRegister : !canSell}
              >
                {isCashClosed
                  ? t("sidebar.actions.openRegister")
                  : t("sidebar.actions.charge")}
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
                      placeholder={t("sidebar.customers.searchPlaceholder")}
                      value={customerSearch}
                      onChange={(event) =>
                        setCustomerSearch(event.target.value)
                      }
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
                    aria-label={t("sidebar.customers.create")}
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
                    <div>{t("sidebar.customers.empty")}</div>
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
                            <Text
                              asChild
                              variant="caption"
                              className="truncate"
                            >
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
                              {t("sidebar.actions.remove")}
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
      </Sidebar>

      {activeStore?.id && currentEmployee?.id && canCreateCustomer && (
        <CustomerFormSheet
          open={openCustomerSheet}
          onOpenChange={setOpenCustomerSheet}
          storeId={activeStore.id}
          actorEmployeeId={currentEmployee.id}
          allowFiscalFields={canUseElectronicInvoicing}
          defaultCountryCode={activeStore.country ?? "CO"}
          onCompleted={() => {
            // Invalidate in background to avoid blocking UI
            void queryClient.invalidateQueries({
              queryKey: ["store-customers", activeStore.id, environment],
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
            <DialogTitle>{t("sidebar.history.title")}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-wrap gap-2">
            <Input
              className="min-w-55 flex-1"
              placeholder={t("sidebar.history.searchPlaceholder")}
              value={invoiceFilter}
              onChange={(e) => setInvoiceFilter(e.target.value)}
            />
            <Button onClick={fetchRemoteSales}>{t("actions.search")}</Button>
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
                {t("sidebar.history.empty")}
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
                        {t("sidebar.history.invoice")}
                      </div>
                      <div className="text-base font-semibold font-mono">
                        #{sale.invoiceId ?? "—"}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {formatSaleDateTime(sale.saleDate, sale.saleTimeZone)}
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
                      {formatSaleStatus(sale.status)}
                    </Badge>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="text-sm">
                      <div className="text-xs text-muted-foreground">
                        {t("sidebar.summary.total")}
                      </div>
                      <div className="font-semibold">
                        {currencySymbol}
                        {sale.total.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-sm">
                      <div className="text-xs text-muted-foreground">
                        {t("sidebar.summary.received")}
                      </div>
                      <div className="font-semibold">
                        {currencySymbol}
                        {(sale.moneyReceived ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {sale.employeeName && (
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.history.cashier")}: {sale.employeeName}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5",
                        sale.hasElectronicInvoice
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                          : "border-border bg-muted/40",
                      )}
                    >
                      {sale.hasElectronicInvoice
                        ? t("sidebar.history.electronicInvoice")
                        : t("sidebar.history.standardSale")}
                    </span>
                    {sale.hasElectronicInvoice &&
                      sale.electronicInvoiceStatus && (
                        <span>
                          {t("sidebar.history.electronicStatus")}:{" "}
                          {sale.electronicInvoiceStatus}
                        </span>
                      )}
                  </div>

                  {sale.status === "failed" && sale.error && (
                    <div className="text-xs text-red-600">
                      {t("sidebar.history.error")}: {sale.error}
                    </div>
                  )}

                  {(sale.isOffline || sale.changeAmount != null) && (
                    <div className="text-xs text-muted-foreground flex flex-wrap gap-2">
                      {sale.isOffline && (
                        <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-700">
                          {t("sidebar.history.offline")}
                        </span>
                      )}
                      {(sale.changeAmount ?? 0) > 0 && (
                        <span>
                          {t("sidebar.summary.change")}: {currencySymbol}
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
                      onClick={() => {
                        void openSaleDetails(sale);
                      }}
                    >
                      {t("sidebar.history.viewDetails")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (sale.hasElectronicInvoice) {
                          void handleElectronicInvoiceDownload(sale, "pdf");
                          return;
                        }

                        void downloadSalePdf({
                          saleId: sale.saleId,
                          invoiceId: sale.invoiceId ?? null,
                          format:
                            sale.receiptType === "ticket" ? "ticket" : "a4",
                          storeName:
                            activeStore?.name || t("sidebar.header.sale"),
                          createdAt: sale.saleDate,
                          locale: lang,
                          timeZone:
                            sale.saleTimeZone ?? activeStore?.timezone ?? null,
                          method:
                            sale.method === "transfer"
                              ? "card"
                              : (sale.method ?? "cash"),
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
                      }}
                      disabled={
                        historyActionKey === sale.key ||
                        (sale.status !== "synced" &&
                          sale.status !== "completed")
                      }
                    >
                      {t("sidebar.history.actions.pdf")}
                    </Button>
                    {sale.hasElectronicInvoice && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            void handleElectronicInvoiceDownload(sale, "xml")
                          }
                          disabled={historyActionKey === sale.key}
                        >
                          {t("sidebar.history.actions.xml")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleOpenDian(sale)}
                          disabled={historyActionKey === sale.key || !sale.fiscal_uid}
                        >
                          {t("sidebar.history.actions.dian")}
                        </Button>
                      </>
                    )}
                    {sale.customerEmail && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void handleSendHistoryEmail(sale)}
                        disabled={historyActionKey === sale.key}
                      >
                        {t("sidebar.history.actions.email")}
                      </Button>
                    )}
                    {salesPermissions.cancel && sale.status === "completed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openStatusAction(sale, "canceled")}
                        disabled={historyActionKey === sale.key}
                      >
                        {t("actions.cancel")}
                      </Button>
                    )}
                    {salesPermissions.refund && sale.status === "completed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openStatusAction(sale, "returned")}
                        disabled={historyActionKey === sale.key}
                      >
                        {t("sidebar.actions.return")}
                      </Button>
                    )}
                    {(sale.status === "pending" ||
                      sale.status === "failed") && (
                      <Button
                        size="sm"
                        onClick={() =>
                          sale.source === "local" && syncSale(sale.saleId)
                        }
                      >
                        {t("actions.retry")}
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
                {t("sidebar.history.retryPending")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Sheet open={openDetails} onOpenChange={setOpenDetails}>
        <SheetContent className="sm:max-w-lg gap-0! overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("sidebar.details.title")}</SheetTitle>
          </SheetHeader>

          {normalizedDetailsSale && (
            <div className="space-y-5 px-4">
              {loadingDetails && (
                <div className="text-xs text-muted-foreground">
                  {t("sidebar.messages.loadingSaleDetail")}
                </div>
              )}
              <div className="rounded-xl border border-dashed bg-muted/10 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {t("sidebar.history.invoice")}
                    </div>
                    <div className="text-lg font-semibold">
                      #{normalizedDetailsSale.invoiceId ?? "—"}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatSaleDateTime(
                        normalizedDetailsSale.saleDate,
                        normalizedDetailsSale.saleTimeZone,
                      )}
                    </div>
                  </div>
                  <Badge
                    className={cn(
                      "text-[10px]",
                      (normalizedDetailsSale.status === "synced" ||
                        normalizedDetailsSale.status === "completed") &&
                        "bg-emerald-500/10 text-emerald-700",
                      normalizedDetailsSale.status === "pending" &&
                        "bg-amber-500/10 text-amber-700",
                      normalizedDetailsSale.status === "syncing" &&
                        "bg-sky-500/10 text-sky-700",
                      normalizedDetailsSale.status === "failed" &&
                        "bg-red-500/10 text-red-700",
                      normalizedDetailsSale.status === "canceled" &&
                        "bg-red-500/10 text-red-700",
                      normalizedDetailsSale.status === "returned" &&
                        "bg-blue-500/10 text-blue-700",
                    )}
                  >
                    {formatSaleStatus(normalizedDetailsSale.status)}
                  </Badge>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.summary.total")}
                    </div>
                    <div className="text-lg font-semibold">
                      {currencySymbol}
                      {normalizedDetailsSale.total.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.summary.received")}
                    </div>
                    <div className="text-lg font-semibold">
                      {currencySymbol}
                      {(
                        normalizedDetailsSale.moneyReceived ?? 0
                      ).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="mt-3 text-xs text-muted-foreground">
                  {normalizedDetailsSale.employeeName
                    ? `${t("sidebar.history.cashier")}: ${normalizedDetailsSale.employeeName}`
                    : `${t("sidebar.history.cashier")}: —`}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5",
                      normalizedDetailsSale.hasElectronicInvoice
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                        : "border-border bg-muted/40",
                    )}
                  >
                    {normalizedDetailsSale.hasElectronicInvoice
                      ? t("sidebar.history.electronicInvoice")
                      : t("sidebar.history.standardSale")}
                  </span>
                  {normalizedDetailsSale.hasElectronicInvoice &&
                    normalizedDetailsSale.electronicInvoiceStatus && (
                      <span>
                        {t("sidebar.history.electronicStatus")}:{" "}
                        {normalizedDetailsSale.electronicInvoiceStatus}
                      </span>
                    )}
                </div>
              </div>

              {normalizedDetailsSale.items &&
                normalizedDetailsSale.items.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium">
                      {t("sidebar.details.items")}
                    </div>
                    <div className="space-y-2">
                      {normalizedDetailsSale.items.map(
                        (i: any, idx: number) => (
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
                              {(
                                i.total ?? i.unit_price * i.qty
                              ).toLocaleString()}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}

              <div className="rounded-lg border border-dashed bg-muted/5 p-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("sidebar.summary.subtotal")}
                  </span>
                  <span className="font-medium">
                    {currencySymbol}
                    {(normalizedDetailsSale.subtotal ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("sidebar.summary.tax")}
                  </span>
                  <span className="font-medium">
                    {currencySymbol}
                    {(normalizedDetailsSale.tax ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="border-t border-dashed" />
                <div className="flex justify-between text-base font-semibold">
                  <span>{t("sidebar.summary.total")}</span>
                  <span>
                    {currencySymbol}
                    {normalizedDetailsSale.total.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                <div>
                  {t("sidebar.payment.title")}:{" "}
                  <span className="text-foreground">
                    {(normalizedDetailsSale.method ?? "cash") === "card"
                      ? t("sidebar.payment.methods.card")
                      : (normalizedDetailsSale.method ?? "cash") === "transfer"
                        ? t("sidebar.payment.methods.transfer")
                        : t("sidebar.payment.methods.cash")}
                  </span>
                </div>
                <div>
                  {t("sidebar.receipt.title")}:{" "}
                  <span className="text-foreground">
                    {normalizedDetailsSale.receiptType === "pdf"
                      ? t("sidebar.receipt.options.pdf")
                      : normalizedDetailsSale.receiptType === "ticket"
                        ? t("sidebar.receipt.options.ticket")
                        : t("sidebar.receipt.options.none")}
                  </span>
                </div>
                {(normalizedDetailsSale.method ?? "cash") === "cash" && (
                  <div className="sm:col-span-2">
                    {t("sidebar.summary.change")}:{" "}
                    <span className="text-foreground">
                      {currencySymbol}
                      {(
                        normalizedDetailsSale.changeAmount ?? 0
                      ).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (normalizedDetailsSale.hasElectronicInvoice) {
                      void handleElectronicInvoiceDownload(
                        normalizedDetailsSale,
                        "pdf",
                      );
                      return;
                    }

                    void downloadSalePdf({
                      saleId: normalizedDetailsSale.saleId,
                      invoiceId: normalizedDetailsSale.invoiceId ?? null,
                      format:
                        normalizedDetailsSale.receiptType === "ticket"
                          ? "ticket"
                          : "a4",
                      storeName: activeStore?.name || t("sidebar.header.sale"),
                      createdAt: normalizedDetailsSale.saleDate,
                      locale: lang,
                      timeZone:
                        normalizedDetailsSale.saleTimeZone ??
                        activeStore?.timezone ??
                        null,
                      method:
                        normalizedDetailsSale.method === "transfer"
                          ? "card"
                          : (normalizedDetailsSale.method ?? "cash"),
                      items: (normalizedDetailsSale.items || []).map(
                        (i: any) => ({
                          name: i.name,
                          qty: i.qty,
                          price: i.unit_price,
                          total: i.unit_price * i.qty,
                        }),
                      ),
                      subtotal: normalizedDetailsSale.subtotal || 0,
                      tax: normalizedDetailsSale.tax || 0,
                      total: normalizedDetailsSale.total,
                      currencySymbol,
                    });
                  }}
                  disabled={historyActionKey === normalizedDetailsSale.key}
                >
                  {t("sidebar.history.actions.pdf")}
                </Button>
                {normalizedDetailsSale.hasElectronicInvoice && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        void handleElectronicInvoiceDownload(
                          normalizedDetailsSale,
                          "xml",
                        )
                      }
                      disabled={historyActionKey === normalizedDetailsSale.key}
                    >
                      {t("sidebar.history.actions.xml")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleOpenDian(normalizedDetailsSale)}
                      disabled={
                        historyActionKey === normalizedDetailsSale.key ||
                        !normalizedDetailsSale.fiscal_uid
                      }
                    >
                      {t("sidebar.history.actions.dian")}
                    </Button>
                  </>
                )}
                {normalizedDetailsSale.customerEmail && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void handleSendHistoryEmail(normalizedDetailsSale)
                    }
                    disabled={historyActionKey === normalizedDetailsSale.key}
                  >
                    {t("sidebar.history.actions.email")}
                  </Button>
                )}
                {normalizedDetailsSale.status === "completed" && (
                  <>
                    {salesPermissions.cancel && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setStatusAction("canceled")}
                        >
                          {t("actions.cancel")}
                        </Button>
                      </>
                    )}
                    {salesPermissions.refund && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setStatusAction("returned")}
                      >
                        {t("sidebar.actions.return")}
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          <SheetFooter className="pt-4">
            <Button variant="outline" onClick={() => setOpenDetails(false)}>
              {t("actions.close")}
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
                ? t("sidebar.statusDialog.cancelTitle")
                : t("sidebar.statusDialog.returnTitle")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {statusAction === "canceled"
                ? t("sidebar.statusDialog.cancelDescription")
                : t("sidebar.statusDialog.returnDescription")}
            </div>

            {!!activeStore?.requieres_pin_cash_register ? (
              <div className="space-y-2">
                <div className="text-sm font-medium">
                  {t("sidebar.statusDialog.authorizationPin")}
                </div>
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
                {t("sidebar.statusDialog.noPinRequired")}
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
              {t("actions.back")}
            </Button>
            <Button
              onClick={handleUpdateStatus}
              className="bg-destructive text-destructive-foreground"
            >
              {t("actions.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openSaleModal} onOpenChange={setOpenSaleModal}>
        <DialogContent className="max-w-md p-0">
          <DialogHeader className="px-4 pt-4">
            <DialogTitle>{t("sidebar.saleModal.title")}</DialogTitle>
            <DialogDescription>
              {t("sidebar.saleModal.description")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 px-4 pb-2">
            <div className="space-y-2">
              <div className="space-y-2">
                <Text variant="muted" className="text-muted-foreground">
                  {t("sidebar.receipt.title")}
                </Text>
                <Select
                  value={receiptUiType}
                  onValueChange={(value) => {
                    if (value === "email") {
                      if (!selectedCustomer?.email) {
                        toast.error(
                          t("sidebar.saleModal.selectCustomerWithEmail"),
                        );
                        return;
                      }
                      setReceiptUiType("email");
                      setReceiptType("pdf");
                      toast.success(
                        t("sidebar.saleModal.emailWillBeSent", {
                          email: maskEmail(selectedCustomer.email),
                        }),
                      );
                      return;
                    }
                    setReceiptUiType(value as "none" | "ticket" | "pdf");
                    setReceiptType(value as "none" | "ticket" | "pdf");
                  }}
                >
                  <SelectTrigger
                    id={receiptId}
                    className="h-10! w-full cursor-pointer [&>span]:flex [&>span]:items-center [&>span]:gap-2"
                  >
                    <SelectValue
                      placeholder={t("sidebar.receipt.selectPlaceholder")}
                    />
                  </SelectTrigger>
                  <SelectContent className="[&_*[role=option]>span>svg]:shrink-0 [&_*[role=option]>span]:flex [&_*[role=option]>span]:gap-2">
                    <SelectItem value="none">
                      <span className="truncate">
                        {t("sidebar.receipt.options.none")}
                      </span>
                    </SelectItem>
                    <SelectItem value="ticket" disabled={!isBridgeConnected}>
                      <IconPrinter aria-hidden="true" size={16} />
                      <span className="truncate">
                        {t("sidebar.receipt.options.printReceipt")}
                      </span>
                    </SelectItem>
                    <SelectItem value="pdf">
                      <IconFileTypePdf aria-hidden="true" size={16} />
                      <span className="truncate">
                        {t("sidebar.receipt.options.downloadPdf")}
                      </span>
                    </SelectItem>
                    <SelectItem
                      value="email"
                      disabled={!selectedCustomer?.email}
                    >
                      <IconMail aria-hidden="true" size={16} />
                      <span className="truncate">
                        {t("sidebar.receipt.options.emailCustomer")}
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {canUseElectronicInvoicing ? (
                <div className="space-y-2 rounded-md py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        {t("sidebar.electronicInvoice.title")}
                      </div>
                      <Text variant="caption" className="text-muted-foreground">
                        {!hasFiscalCompanyProfile
                          ? t("sidebar.electronicInvoice.companyDataRequired")
                          : issueElectronicInvoice
                            ? !selectedCustomer
                              ? t("sidebar.electronicInvoice.selectCustomer")
                              : !selectedCustomer.is_fiscal_complete
                                ? t(
                                    "sidebar.electronicInvoice.customerDataMissing",
                                  )
                                : t(
                                    "sidebar.electronicInvoice.willValidateOnSync",
                                  )
                            : t("sidebar.electronicInvoice.enableOnlyIfNeeded")}
                      </Text>
                    </div>
                    <Switch
                      checked={issueElectronicInvoice}
                      disabled={!hasFiscalCompanyProfile || !selectedCustomer}
                      onCheckedChange={setIssueElectronicInvoice}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-2">
              <Text variant="muted" className="text-muted-foreground">
                {t("sidebar.payment.title")}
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
                  label={t("sidebar.payment.receivedAmount")}
                  value={received}
                  config={POS_COUNTRY_CONFIG[storeCountry]}
                  onChange={setReceived}
                  hasForm={false}
                  className="h-10"
                  placeholder={t("sidebar.payment.receivedAmountPlaceholder")}
                />
                {received !== null && received < totalValue && (
                  <div className="text-xs text-muted-foreground">
                    {t("sidebar.messages.insufficientAmount")}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5 pb-1">
              <div className="space-y-1 rounded-md bg-muted p-2">
                {selectedCustomer && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t("sidebar.customers.customer")}
                    </span>
                    <span>{selectedCustomer.full_name}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t("sidebar.summary.total")}
                  </span>
                  <span className="font-medium">
                    {currencySymbol}
                    {totalValue.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t("sidebar.summary.change")}
                  </span>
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
              {t("actions.cancel")}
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
              {t("sidebar.saleModal.confirmSale")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openSaleSummary} onOpenChange={setOpenSaleSummary}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("sidebar.saleSummary.title")}</DialogTitle>
          </DialogHeader>
          {saleSummary && (
            <div className="space-y-4">
              <div className="rounded-lg border border-dashed bg-muted/10 p-4">
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {t("sidebar.saleSummary.summary")}
                </div>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.summary.total")}
                    </div>
                    <div className="text-xl font-semibold text-emerald-700">
                      {currencySymbol}
                      {saleSummary.total.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.summary.received")}
                    </div>
                    <div className="text-base font-medium">
                      {currencySymbol}
                      {saleSummary.moneyReceived.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.summary.change")}
                    </div>
                    <div className="text-base font-semibold text-emerald-700">
                      {currencySymbol}
                      {saleSummary.change.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.saleSummary.method")}
                    </div>
                    <div className="text-base font-medium">
                      {saleSummary.method === "cash"
                        ? t("sidebar.payment.methods.cash")
                        : t("sidebar.payment.methods.card")}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.receipt.title")}
                    </div>
                    <div className="text-base font-medium">
                      {saleSummary.receiptType === "ticket"
                        ? t("sidebar.receipt.options.ticket")
                        : saleSummary.receiptType === "pdf"
                          ? t("sidebar.receipt.options.pdf")
                          : t("sidebar.receipt.options.none")}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.saleSummary.electronic")}
                    </div>
                    <div className="text-base font-medium">
                      {saleSummary.issueElectronicInvoice
                        ? t("common.yes")
                        : t("common.no")}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.saleSummary.items")}
                    </div>
                    <div className="text-base font-medium">
                      {saleSummary.items.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("sidebar.history.invoice")}
                    </div>
                    <div className="text-base font-mono">
                      #{saleSummary.invoiceId}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {t("sidebar.saleSummary.closesIn", {
                    seconds: summaryCountdown,
                  })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setOpenSaleSummary(false)}
                >
                  {t("actions.closeNow")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
