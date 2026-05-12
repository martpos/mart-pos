import { encode as encodeToToon } from "@toon-format/toon";
import {
  getDashboardSummary,
  getDashboardMetris,
  getEmployeeSalesComparison,
  getLowStockProducts,
  getProductSalesSummaryAction,
  getSalesOverviewAction,
  getTopSellingProducts,
} from "@features/dashboard";
import {
  getMySubscriptionAction,
  getPlanUsageByEmployeeAction,
} from "@features/billing";
import {
  getCashRegistersAction,
  getSalesByRegisterAction,
} from "@features/cash-registers";
import {
  getCustomerByIdAction,
  getCustomerPurchaseSummaryAction,
  getCustomersAction,
  getTopCustomersAction,
} from "@features/customers";
import {
  getEmployeeSalesSummaryAction,
  getStoreEmployeesAction,
} from "@features/employees";
import {
  getElectronicInvoicesAction,
  getFiscalOverviewAction,
} from "@features/fiscal";
import {
  getDeadStockProductsAction,
  getInventoryOverviewAction,
  getProductsAction,
  getStockMovementsAction,
} from "@features/inventory";
import {
  getCashSessionDetailAction,
  getCashSessionsHistoryAction,
  getOpenCashSessionAction,
  getSaleByIdOrNumberAction,
  getSalesHistoryAction,
} from "@features/pos";
import {
  getStoreBusinessOverviewAction,
  getStoreByIdAction,
  getStoreOperationalOverviewAction,
} from "@features/stores";

type Environment = "sandbox" | "production";
type Range = "1d" | "7d" | "30d" | "3m";
type TrendRange = "1h" | Range;

function toCount(value: unknown) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric : 0;
}

function normalizeEnvironmentBucket(environment: Environment) {
  return environment === "production" ? "live" : "sandbox";
}

function getLocalDateParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    second: Number(get("second")),
  };
}

function zonedDateTimeToUtc(dateTime: {
  year: number;
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  second?: number;
}, timeZone: string) {
  const guess = new Date(
    Date.UTC(
      dateTime.year,
      dateTime.month - 1,
      dateTime.day,
      dateTime.hour ?? 0,
      dateTime.minute ?? 0,
      dateTime.second ?? 0,
      0,
    ),
  );

  const localized = getLocalDateParts(guess, timeZone);
  const localizedAsUtc = Date.UTC(
    localized.year,
    localized.month - 1,
    localized.day,
    localized.hour,
    localized.minute,
    localized.second,
    0,
  );

  const offset = localizedAsUtc - guess.getTime();

  return new Date(guess.getTime() - offset);
}

function getStoreTodayRange(timeZone?: string | null) {
  const resolvedTimeZone = timeZone || "UTC";
  const now = new Date();
  const localNow = getLocalDateParts(now, resolvedTimeZone);

  const startUtc = zonedDateTimeToUtc(
    {
      year: localNow.year,
      month: localNow.month,
      day: localNow.day,
      hour: 0,
      minute: 0,
      second: 0,
    },
    resolvedTimeZone,
  );

  const endUtc = zonedDateTimeToUtc(
    {
      year: localNow.year,
      month: localNow.month,
      day: localNow.day,
      hour: 23,
      minute: 59,
      second: 59,
    },
    resolvedTimeZone,
  );

  const localDateLabel = `${localNow.year}-${String(localNow.month).padStart(2, "0")}-${String(localNow.day).padStart(2, "0")}`;

  return {
    timeZone: resolvedTimeZone,
    localDateLabel,
    startDate: startUtc.toISOString(),
    endDate: endUtc.toISOString(),
  };
}

function getStoreCalendarWindow(input: {
  timeZone?: string | null;
  calendarDays: number;
  endDayOffset?: number;
}) {
  const resolvedTimeZone = input.timeZone || "UTC";
  const now = new Date();
  const localNow = getLocalDateParts(now, resolvedTimeZone);
  const anchorUtc = zonedDateTimeToUtc(
    {
      year: localNow.year,
      month: localNow.month,
      day: localNow.day,
      hour: 12,
      minute: 0,
      second: 0,
    },
    resolvedTimeZone,
  );

  const endAnchor = new Date(anchorUtc);
  endAnchor.setUTCDate(endAnchor.getUTCDate() - (input.endDayOffset ?? 0));

  const startAnchor = new Date(endAnchor);
  startAnchor.setUTCDate(startAnchor.getUTCDate() - (input.calendarDays - 1));

  const endLocal = getLocalDateParts(endAnchor, resolvedTimeZone);
  const startLocal = getLocalDateParts(startAnchor, resolvedTimeZone);

  const startUtc = zonedDateTimeToUtc(
    {
      year: startLocal.year,
      month: startLocal.month,
      day: startLocal.day,
      hour: 0,
      minute: 0,
      second: 0,
    },
    resolvedTimeZone,
  );

  const endUtc = zonedDateTimeToUtc(
    {
      year: endLocal.year,
      month: endLocal.month,
      day: endLocal.day,
      hour: 23,
      minute: 59,
      second: 59,
    },
    resolvedTimeZone,
  );

  const toLabel = (parts: { year: number; month: number; day: number }) =>
    `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;

  return {
    timeZone: resolvedTimeZone,
    startLocalDate: toLabel(startLocal),
    endLocalDate: toLabel(endLocal),
    startDate: startUtc.toISOString(),
    endDate: endUtc.toISOString(),
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isUniformObjectArray(value: unknown): value is Record<string, unknown>[] {
  if (!Array.isArray(value) || value.length < 2) return false;
  if (!value.every(isPlainObject)) return false;

  const firstKeys = Object.keys(value[0]);
  return value.every((item) => {
    const keys = Object.keys(item);
    return (
      keys.length === firstKeys.length &&
      keys.every((key, index) => key === firstKeys[index])
    );
  });
}

function shouldSerializeToToon(value: unknown): boolean {
  if (isUniformObjectArray(value)) return true;

  if (!isPlainObject(value)) return false;

  return Object.values(value).some((nestedValue) => isUniformObjectArray(nestedValue));
}

function serializeForAssistant<T>(value: T): T | { serialization: "toon"; content: string } {
  if (!shouldSerializeToToon(value)) {
    return value;
  }

  return {
    serialization: "toon",
    content: encodeToToon(value, { delimiter: "\t" }),
  };
}

function formatHour12(hour: number | null | undefined) {
  if (!Number.isInteger(hour) || hour == null || hour < 0 || hour > 23) {
    return null;
  }

  const suffix = hour >= 12 ? "PM" : "AM";
  const normalizedHour = hour % 12 || 12;
  return `${normalizedHour}:00 ${suffix}`;
}

function getDefaultLast30DaysRange() {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 30);

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
}

function pickBestProductMatch(products: any[], query?: string) {
  if (!products.length) return null;
  const normalizedQuery = String(query ?? "")
    .trim()
    .toLowerCase();

  if (!normalizedQuery) return products[0];

  return (
    products.find(
      (product) => String(product.sku ?? "").toLowerCase() === normalizedQuery,
    ) ??
    products.find(
      (product) => String(product.name ?? "").toLowerCase() === normalizedQuery,
    ) ??
    products[0]
  );
}

function mapProductSummary(product: any) {
  return {
    internal_product_id: product.id,
    name: product.name,
    description: product.description,
    sku: product.sku,
    barcode: product.barcode,
    price: product.price,
    cost_price: product.cost_price,
    tax: product.tax,
    status: product.status,
    stock: product.on_hand,
    category_name: product.category_name,
    is_visible_public: product.is_visible_public,
    is_sellable: product.is_sellable,
    tracks_inventory: product.tracks_inventory,
    inventory_unit_label: product.inventory_unit_label,
    product_type: product.product_kind,
    presentations: Array.isArray(product.presentations)
      ? product.presentations.map((presentation: any) => ({
          internal_presentation_id: presentation.id,
          name: presentation.name,
          description: presentation.description ?? null,
          sku: presentation.sku ?? null,
          barcode: presentation.barcode ?? null,
          price: presentation.price,
          secondary_price: presentation.secondary_price ?? null,
          tertiary_price: presentation.tertiary_price ?? null,
          unit_factor: presentation.unit_factor,
          is_sellable: presentation.is_sellable ?? null,
          is_active: presentation.is_active ?? null,
        }))
      : [],
    variant_attributes: product.variant_attributes ?? {},
    bulk_config: product.bulk_config ?? null,
    created_at: product.created_at,
    updated_at: product.updated_at,
  };
}

function mapCustomerSummary(customer: any) {
  return {
    internal_customer_id: customer.id,
    full_name: customer.full_name,
    legal_name: customer.legal_name,
    trade_name: customer.trade_name,
    phone: customer.phone,
    billing_phone: customer.billing_phone,
    email: customer.email,
    billing_email: customer.billing_email,
    address: customer.address,
    tax_id: customer.tax_id,
    notes: customer.notes,
    is_active: customer.is_active,
    country_code: customer.country_code,
    is_fiscal_complete: customer.is_fiscal_complete,
    created_at: customer.created_at,
    updated_at: customer.updated_at,
  };
}

function mapEmployeeSummary(employee: any) {
  return {
    internal_employee_id: employee.id,
    full_name: employee.full_name,
    email: employee.email,
    role: employee.role,
    phone_number: employee.phone_number,
    second_phone_number: employee.second_phone_number ?? null,
    is_active: employee.is_active,
    is_fired: employee.is_fired ?? false,
    invitation_status: employee.invitation_status ?? null,
    requires_cash_register_pin: employee.requieres_pin_cash_register ?? null,
    created_at: employee.created_at ?? null,
  };
}

function mapSaleHistoryItem(sale: any) {
  return {
    internal_sale_id: sale.id,
    sale_number: sale.sale_number,
    created_at: sale.created_at,
    sale_date: sale.sale_date,
    customer_name: sale.customer_name,
    employee_name: sale.employee_name,
    payment_method: sale.payment_method,
    subtotal: sale.subtotal,
    discount: sale.discount,
    tax: sale.tax,
    total: sale.total,
    total_items_quantity: sale.total_items_quantity,
    status: sale.status,
    has_electronic_invoice: sale.has_electronic_invoice,
    electronic_invoice_status: sale.electronic_invoice_status,
    is_refund: sale.is_refund,
    notes: sale.notes,
    sale_timezone: sale.sale_timezone ?? null,
  };
}

export async function getSalesTodayTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  timezone?: string | null;
}) {
  const todayRange = getStoreTodayRange(input.timezone);

  const [salesHistory, trendEvents] = await Promise.all([
    getSalesHistoryAction({
      store_id: input.storeId,
      environment: input.environment,
      startDate: todayRange.startDate,
      endDate: todayRange.endDate,
      status: null,
      search: null,
      employee_id: input.employeeId,
      actor_employee_id: input.employeeId,
      limit: 100,
      offset: 0,
    }),
    getDashboardMetris(
      input.storeId,
      input.environment,
      "1d",
      input.employeeId,
    ),
  ]);

  if (salesHistory.error || !salesHistory.data) {
    throw new Error(
      salesHistory.error?.message ??
        "No se pudo cargar el resumen de ventas de hoy.",
    );
  }

  const todaySales = salesHistory.data.filter((sale) => {
    if (!sale.sale_date) return false;

    const localDate = getLocalDateParts(
      new Date(sale.sale_date),
      todayRange.timeZone,
    );

    const saleLocalDateLabel = `${localDate.year}-${String(localDate.month).padStart(2, "0")}-${String(localDate.day).padStart(2, "0")}`;

    return saleLocalDateLabel === todayRange.localDateLabel;
  });

  const trendRows = (trendEvents.data ?? []).filter(
    (event) => event.sale_local_date === todayRange.localDateLabel,
  );

  const hourlyTotals = trendRows.reduce<Record<string, number>>((acc, event) => {
    const hourKey = event.sale_local_hour_key;
    acc[hourKey] = (acc[hourKey] ?? 0) + Number(event.total_sales ?? 0);
    return acc;
  }, {});

  const bestHourEntry = Object.entries(hourlyTotals).sort(
    (a, b) => b[1] - a[1],
  )[0];

  const bestSaleHour = bestHourEntry
    ? Number(bestHourEntry[0].split(":")[0] ?? NaN)
    : null;

  const grossSales = todaySales.reduce(
    (sum, sale) => sum + Number(sale.total ?? 0),
    0,
  );
  const itemsSold = todaySales.reduce(
    (sum, sale) => sum + Number(sale.total_items_quantity ?? 0),
    0,
  );
  const refundCount = todaySales.filter((sale) => sale.is_refund).length;
  const refundAmount = todaySales
    .filter((sale) => sale.is_refund)
    .reduce((sum, sale) => sum + Number(sale.total ?? 0), 0);

  const salesCount = todaySales.length;
  const avgTicket = salesCount > 0 ? grossSales / salesCount : 0;

  return {
    date_scope: "store_calendar_day",
    local_date: todayRange.localDateLabel,
    applied_start_date: todayRange.startDate,
    applied_end_date: todayRange.endDate,
    timezone: todayRange.timeZone,
    has_sales_today: salesCount > 0,
    sales_count: salesCount,
    gross_sales: grossSales,
    net_sales: grossSales,
    avg_ticket: avgTicket,
    items_sold: itemsSold,
    refund_count: refundCount,
    refund_amount: refundAmount,
    best_sale_hour: Number.isFinite(bestSaleHour) ? bestSaleHour : null,
    best_sale_hour_label: formatHour12(
      Number.isFinite(bestSaleHour) ? bestSaleHour : null,
    ),
    top_products: [],
    sales: todaySales.map((sale) => ({
      internal_sale_id: sale.id,
      sale_number: sale.sale_number,
      sale_date: sale.sale_date,
      customer_name: sale.customer_name,
      employee_name: sale.employee_name,
      payment_method: sale.payment_method,
      total: sale.total,
      total_items_quantity: sale.total_items_quantity,
      status: sale.status,
    })),
  };
}

export async function getCurrentEnvironmentTool(input: {
  environment: Environment;
}) {
  return {
    current_environment: input.environment,
    is_sandbox: input.environment === "sandbox",
    is_production: input.environment === "production",
  };
}

export async function getStoreOverviewTool(input: {
  storeId: string;
  environment: Environment;
}) {
  const [overview, store] = await Promise.all([
    getStoreBusinessOverviewAction(input.storeId),
    getStoreByIdAction(input.storeId),
  ]);

  if (overview.error || !overview.data) {
    throw new Error(
      overview.error?.message ?? "No se pudo cargar el overview de la tienda.",
    );
  }

  const bucket = normalizeEnvironmentBucket(input.environment);
  const envSummary = overview.data[bucket];

  return {
    internal_store_id: input.storeId,
    current_environment: input.environment,
    basic_profile_completed: overview.data.basic_profile_completed,
    store: store.data
      ? {
          name: store.data.name ?? null,
          city: store.data.city ?? null,
          country: store.data.country ?? null,
          address: store.data.address ?? null,
          phone: store.data.phone ?? null,
          currency_code: store.data.currency_code ?? null,
          timezone: store.data.timezone ?? null,
          locale: store.data.locale ?? null,
          is_active: store.data.is_active ?? null,
        }
      : null,
    current_environment_metrics: {
      product_count: envSummary.product_count,
      sale_count: envSummary.sale_count,
      customer_count: envSummary.customer_count,
      cash_register_count: envSummary.cash_register_count,
      open_cash_session_count: envSummary.open_cash_session_count,
      last_product_at: envSummary.last_product_at,
      last_sale_at: envSummary.last_sale_at,
      has_created_product: envSummary.has_created_product,
      has_completed_sale: envSummary.has_completed_sale,
      team_setup_unlocked: envSummary.team_setup_unlocked,
      sales_history_unlocked: envSummary.sales_history_unlocked,
    },
  };
}

export async function getProductCountTool(input: {
  storeId: string;
  environment: Environment;
}) {
  const overview = await getStoreBusinessOverviewAction(input.storeId);

  if (overview.error || !overview.data) {
    throw new Error(
      overview.error?.message ?? "No se pudo cargar el conteo de productos.",
    );
  }

  const bucket = normalizeEnvironmentBucket(input.environment);
  const envSummary = overview.data[bucket];

  return {
    environment: input.environment,
    total_products: envSummary.product_count,
    has_created_product: envSummary.has_created_product,
    last_product_at: envSummary.last_product_at,
  };
}

export async function getTopProductsTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  range?: Range;
  limit?: number;
}) {
  const result = await getTopSellingProducts(
    input.storeId,
    input.environment,
    input.employeeId,
    input.range ?? "1d",
    input.limit ?? 5,
  );

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el top de productos.",
    );
  }

  return result.data.map((product) => ({
    internal_product_id: product.product_id,
    rank: product.rank,
    name: product.product_name,
    sku: product.sku,
    total_qty: product.total_qty,
    total_revenue: product.total_revenue,
  }));
}

export async function getLowStockTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  threshold?: number;
}) {
  const result = await getLowStockProducts(
    input.storeId,
    input.environment,
    input.employeeId,
    input.threshold ?? 10,
  );

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar productos con stock bajo.",
    );
  }

  return serializeForAssistant(
    result.data.map((product) => ({
      internal_product_id: product.product_id,
      name: product.product_name,
      sku: product.sku,
      stock: product.on_hand,
      threshold: product.threshold,
    })),
  );
}

export async function searchProductsTool(input: {
  storeId: string;
  environment: Environment;
  search: string;
  limit?: number;
}) {
  const result = await getProductsAction(
    input.storeId,
    input.environment,
    input.search,
    null,
    false,
    input.limit ?? 8,
  );

  if (result.error) {
    throw new Error(result.error.message ?? "No se pudo buscar productos.");
  }

  return serializeForAssistant(result.data.map(mapProductSummary));
}

export async function getProductDetailTool(input: {
  storeId: string;
  environment: Environment;
  query?: string;
  internalProductId?: string;
}) {
  const result = await getProductsAction(
    input.storeId,
    input.environment,
    input.query ?? "",
    null,
    false,
    input.internalProductId ? 1 : 8,
    null,
    input.internalProductId
      ? { productId: input.internalProductId }
      : undefined,
  );

  if (result.error) {
    throw new Error(result.error.message ?? "No se pudo cargar el producto.");
  }

  const product = pickBestProductMatch(result.data, input.query);

  if (!product) {
    return null;
  }

  return mapProductSummary(product);
}

export async function getProductStockMovementsTool(input: {
  storeId: string;
  environment: Environment;
  internalProductId: string;
  type?: "all" | "in" | "out" | "adjust";
  limit?: number;
  offset?: number;
}) {
  const result = await getStockMovementsAction({
    store_id: input.storeId,
    environment: input.environment,
    product_id: input.internalProductId,
    type: input.type ?? "all",
    min_qty: null,
    max_qty: null,
    limit: input.limit ?? 20,
    offset: input.offset ?? 0,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar movimientos de stock.",
    );
  }

  return serializeForAssistant(
    result.data.map((movement) => ({
      internal_stock_movement_id: movement.id,
      date: movement.date,
      type: movement.type,
      quantity: movement.quantity,
      unit_cost: movement.unit_cost,
      reason: movement.reason,
      ref_table: movement.ref_table,
      ref_id: movement.ref_id,
      created_by: movement.created_by,
      created_at: movement.created_at,
      movement_timezone: movement.movement_timezone,
    })),
  );
}

export async function getSalesHistoryTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  timezone?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  calendarDays?: number | null;
  endDayOffset?: number | null;
  status?: string | null;
  search?: string | null;
  limit?: number;
  offset?: number;
}) {
  const calendarWindow =
    !input.startDate && !input.endDate && input.calendarDays
      ? getStoreCalendarWindow({
          timeZone: input.timezone,
          calendarDays: input.calendarDays,
          endDayOffset: input.endDayOffset ?? 0,
        })
      : null;

  const defaultRange =
    !input.startDate &&
    !input.endDate &&
    !input.search &&
    !input.calendarDays
      ? getDefaultLast30DaysRange()
      : null;

  const result = await getSalesHistoryAction({
    store_id: input.storeId,
    environment: input.environment,
    startDate:
      input.startDate ??
      calendarWindow?.startDate ??
      defaultRange?.startDate ??
      null,
    endDate:
      input.endDate ?? calendarWindow?.endDate ?? defaultRange?.endDate ?? null,
    status: input.status ?? null,
    search: input.search ?? null,
    employee_id: input.employeeId,
    actor_employee_id: input.employeeId,
    limit: input.limit ?? 10,
    offset: input.offset ?? 0,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el historial de ventas.",
    );
  }

  return serializeForAssistant({
    applied_start_date:
      input.startDate ?? calendarWindow?.startDate ?? defaultRange?.startDate ?? null,
    applied_end_date:
      input.endDate ?? calendarWindow?.endDate ?? defaultRange?.endDate ?? null,
    applied_start_local_date: calendarWindow?.startLocalDate ?? null,
    applied_end_local_date: calendarWindow?.endLocalDate ?? null,
    applied_timezone: calendarWindow?.timeZone ?? input.timezone ?? null,
    total_count: toCount(result.data[0]?.total_count ?? 0),
    items: result.data.map(mapSaleHistoryItem),
  });
}

export async function getSalesYesterdayTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  timezone?: string | null;
  limit?: number;
  offset?: number;
}) {
  return getSalesHistoryTool({
    storeId: input.storeId,
    environment: input.environment,
    employeeId: input.employeeId,
    timezone: input.timezone,
    calendarDays: 1,
    endDayOffset: 1,
    limit: input.limit ?? 50,
    offset: input.offset ?? 0,
  });
}

export async function getSalesRecentCalendarDaysTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  timezone?: string | null;
  calendarDays: number;
  endDayOffset?: number;
  limit?: number;
  offset?: number;
}) {
  return getSalesHistoryTool({
    storeId: input.storeId,
    environment: input.environment,
    employeeId: input.employeeId,
    timezone: input.timezone,
    calendarDays: input.calendarDays,
    endDayOffset: input.endDayOffset ?? 0,
    limit: input.limit ?? 100,
    offset: input.offset ?? 0,
  });
}

export async function getSaleDetailTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  internalSaleId?: string;
  saleNumber?: number;
}) {
  const result = await getSaleByIdOrNumberAction({
    store_id: input.storeId,
    environment: input.environment,
    actor_employee_id: input.employeeId,
    sale_id: input.internalSaleId ?? null,
    sale_number: input.saleNumber ?? null,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el detalle de la venta.",
    );
  }

  if (!result.data.found || !result.data.sale) {
    return null;
  }

  const sale = result.data.sale;
  const fiscal = result.data.fiscal ?? null;

  return serializeForAssistant({
    found: true,
    internal_sale_id: sale.id ?? null,
    sale_number: sale.sale_number ?? null,
    created_at: sale.created_at ?? null,
    updated_at: sale.updated_at ?? null,
    sale_date: sale.sale_date ?? null,
    internal_cash_register_id: sale.cash_register_id ?? null,
    cash_register_name: sale.cash_register_name ?? null,
    internal_cash_session_id: sale.cash_session_id ?? null,
    internal_employee_id: sale.employee_id ?? null,
    internal_customer_id: sale.customer_id ?? null,
    status: sale.status ?? null,
    customer_name: sale.customer_name ?? null,
    employee_name: sale.employee_name ?? null,
    payment_method: sale.payment_method ?? null,
    payment_amount: sale.payment_amount ?? null,
    money_received: sale.money_received ?? null,
    change_amount: sale.change_amount ?? null,
    currency_code: sale.currency_code ?? null,
    subtotal: sale.subtotal ?? null,
    discount: sale.discount_total ?? null,
    tax: sale.tax_total ?? null,
    total: sale.grand_total ?? null,
    notes: sale.notes ?? null,
    has_electronic_invoice: result.data.has_electronic_invoice ?? false,
    fiscal_uid: fiscal?.fiscal_uid ?? result.data.fiscal_uid ?? null,
    sale_timezone: sale.sale_timezone ?? null,
    is_refund: sale.is_refund ?? false,
    is_offline: sale.is_offline ?? false,
    electronic_invoice: fiscal
      ? {
          internal_electronic_invoice_id: fiscal.electronic_invoice_id ?? null,
          status: fiscal.status ?? null,
          reference_code: fiscal.reference_code ?? null,
          invoice_number: fiscal.invoice_number ?? null,
          fiscal_uid: fiscal.fiscal_uid ?? null,
          created_at: fiscal.created_at ?? null,
          validated_at: fiscal.validated_at ?? null,
        }
      : null,
    total_items_quantity: Array.isArray(result.data.items)
      ? result.data.items.reduce(
          (sum, item) => sum + Number(item.quantity ?? 0),
          0,
        )
      : 0,
    items: Array.isArray(result.data.items)
      ? result.data.items.map((item) => ({
          internal_sale_item_id: item.id ?? null,
          internal_product_id: item.product_id ?? null,
          internal_employee_id: item.employee_id ?? null,
          product_name: item.name ?? null,
          quantity: item.quantity ?? null,
          measure_unit_code: item.measure_unit_code ?? null,
          sale_unit_label: item.sale_unit_label ?? null,
          product_kind: item.product_kind ?? null,
          price: item.unit_price ?? null,
          discount: item.discount_amount ?? null,
          tax: item.tax_amount ?? null,
          total: item.line_total ?? null,
          created_at: item.created_at ?? null,
        }))
      : [],
  });
}

export async function getSalesTrendTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  range?: TrendRange;
}) {
  const result = await getDashboardMetris(
    input.storeId,
    input.environment,
    input.range ?? "30d",
    input.employeeId,
  );

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar la tendencia de ventas.",
    );
  }

  return serializeForAssistant(
    result.data.map((event) => ({
      internal_sale_id: event.sale_id,
      sale_number: event.sale_number,
      sale_date: event.sale_date,
      sale_local_date: event.sale_local_date,
      sale_local_time: event.sale_local_time,
      sale_local_hour_key: event.sale_local_hour_key,
      total_sales: event.total_sales,
      employee_name: event.employee_name,
    })),
  );
}

export async function getCustomerCountTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  isActive?: boolean | null;
}) {
  const result = await getCustomersAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
    isActive: input.isActive ?? null,
    limit: 1,
    offset: 0,
  });

  if (result.error) {
    throw new Error(result.error.message ?? "No se pudo contar clientes.");
  }

  return {
    total_customers: toCount(result.data?.[0]?.total_count ?? 0),
    is_active_filter: input.isActive ?? null,
  };
}

export async function searchCustomersTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  query: string;
  isActive?: boolean | null;
  limit?: number;
  offset?: number;
}) {
  const result = await getCustomersAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
    search: input.query,
    isActive: input.isActive ?? null,
    limit: input.limit ?? 8,
    offset: input.offset ?? 0,
  });

  if (result.error || !result.data) {
    throw new Error(result.error?.message ?? "No se pudo buscar clientes.");
  }

  return serializeForAssistant({
    total_count: toCount(result.data[0]?.total_count ?? 0),
    items: result.data.map(mapCustomerSummary),
  });
}

export async function getCustomerDetailTool(input: {
  environment: Environment;
  employeeId: string;
  internalCustomerId: string;
}) {
  const result = await getCustomerByIdAction(
    input.internalCustomerId,
    input.environment,
    input.employeeId,
  );

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el detalle del cliente.",
    );
  }

  return mapCustomerSummary(result.data);
}

export async function getEmployeeCountTool(input: {
  storeId: string;
  activeOnly?: boolean;
}) {
  const result = await getStoreEmployeesAction(input.storeId);

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el conteo de empleados.",
    );
  }

  const employees = input.activeOnly
    ? result.data.filter(
        (employee) => employee?.is_active && !employee?.is_fired,
      )
    : result.data;

  return {
    total_employees: employees.length,
    active_only: input.activeOnly ?? false,
  };
}

export async function searchEmployeesTool(input: {
  storeId: string;
  query?: string;
  activeOnly?: boolean;
}) {
  const result = await getStoreEmployeesAction(input.storeId);

  if (result.error || !result.data) {
    throw new Error(result.error?.message ?? "No se pudo buscar empleados.");
  }

  const query = String(input.query ?? "")
    .trim()
    .toLowerCase();

  const filtered = result.data.filter((employee) => {
    if (input.activeOnly && (!employee?.is_active || employee?.is_fired)) {
      return false;
    }

    if (!query) return true;

    return [
      employee?.full_name,
      employee?.email,
      employee?.role,
      employee?.phone_number,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  return serializeForAssistant(filtered.map(mapEmployeeSummary));
}

export async function getEmployeeRankingTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  range?: Range;
}) {
  const result = await getEmployeeSalesComparison(
    input.storeId,
    input.environment,
    input.employeeId,
    input.range ?? "30d",
  );

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el ranking de empleados.",
    );
  }

  return serializeForAssistant(
    result.data.map((employee) => ({
      internal_employee_id: employee.employee_id,
      employee_name: employee.employee_name,
      sales_count: employee.sales_count,
      total_sales: employee.total_sales,
      products_sold: employee.products_sold,
      total_profit: employee.total_profit,
    })),
  );
}

export async function getCashSessionsTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  cashRegisterId?: string | null;
  status?: string | null;
  search?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  limit?: number;
  offset?: number;
}) {
  const defaultRange =
    !input.startDate && !input.endDate && !input.search
      ? getDefaultLast30DaysRange()
      : null;

  const result = await getCashSessionsHistoryAction({
    store_id: input.storeId,
    environment: input.environment,
    actor_employee_id: input.employeeId,
    cash_register_id: input.cashRegisterId ?? null,
    status: input.status ?? null,
    search: input.search ?? null,
    start_date: input.startDate ?? defaultRange?.startDate ?? null,
    end_date: input.endDate ?? defaultRange?.endDate ?? null,
    limit: input.limit ?? 10,
    offset: input.offset ?? 0,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar las sesiones de caja.",
    );
  }

  return serializeForAssistant({
    applied_start_date: input.startDate ?? defaultRange?.startDate ?? null,
    applied_end_date: input.endDate ?? defaultRange?.endDate ?? null,
    total_count: toCount(result.data[0]?.total_count ?? 0),
    items: result.data.map((session) => ({
      internal_cash_session_id: session.session_id,
      internal_cash_register_id: session.cash_register_id,
      cash_register_name: session.cash_register_name,
      status: session.status,
      opened_at: session.opened_at,
      closed_at: session.closed_at,
      opened_by_employee_name: session.opened_by_employee_name,
      closed_by_employee_name: session.closed_by_employee_name,
      opening_cash: session.opening_cash,
      closing_cash: session.closing_cash,
      total_refunds_count: session.total_refunds_count,
      total_refunds_amount: session.total_refunds_amount,
      cash_sales_amount: session.cash_sales_amount,
      card_sales_amount: session.card_sales_amount,
      mixed_sales_amount: session.mixed_sales_amount,
      duration_minutes: session.duration_minutes,
      total_sales_count: session.total_sales_count,
      total_sales_amount: session.total_sales_amount,
      expected_cash: session.expected_cash,
      cash_variance: session.cash_variance,
      notes: session.notes,
      session_timezone: session.session_timezone,
    })),
  });
}

export async function getRegisterSalesTool(input: {
  employeeId: string;
  internalCashRegisterId: string;
  internalCashSessionId?: string | null;
  invoiceId?: number | null;
  limit?: number;
  offset?: number;
}) {
  const result = await getSalesByRegisterAction({
    cashRegisterId: input.internalCashRegisterId,
    cashSessionId: input.internalCashSessionId ?? null,
    invoiceId: input.invoiceId ?? null,
    actorEmployeeId: input.employeeId,
    limit: input.limit ?? 10,
    offset: input.offset ?? 0,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar ventas de la caja.",
    );
  }

  return serializeForAssistant({
    total_count: toCount(result.data[0]?.total_count ?? 0),
    items: result.data.map((sale) => ({
      internal_sale_id: sale.id,
      invoice_id: sale.invoice_id ?? null,
      environment: sale.environment ?? null,
      sale_date: sale.sale_date ?? null,
      sale_timezone: sale.sale_timezone ?? null,
      grand_total: sale.grand_total ?? null,
      money_received: sale.money_received ?? null,
      change_amount: sale.change_amount ?? null,
      payment_method: sale.payment_method ?? null,
      status: sale.status ?? null,
      is_refund: sale.is_refund ?? false,
      is_offline: sale.is_offline ?? false,
      internal_employee_id: sale.employee_id ?? null,
      employee_name: sale.employee_name ?? null,
      internal_cash_register_id: sale.cash_register_id ?? null,
      cash_register_name: sale.cash_register_name ?? null,
      internal_cash_session_id: sale.cash_session_id ?? null,
      items: Array.isArray(sale.items)
        ? sale.items.map((item: any) => ({
            name: item.name ?? null,
            quantity: item.quantity ?? null,
            unit_price: item.unit_price ?? null,
          }))
        : [],
    })),
  });
}

export async function getCashRegistersTool(input: { storeId: string }) {
  const result = await getCashRegistersAction(input.storeId);

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar las cajas registradoras.",
    );
  }

  return serializeForAssistant(
    result.data.map((register) => ({
      internal_cash_register_id: register.id,
      name: register.name,
      is_active: register.is_active,
      created_at: register.created_at,
      updated_at: register.updated_at,
      store_timezone: register.store_timezone,
    })),
  );
}

export async function getOpenCashSessionTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  cashRegisterId?: string;
}) {
  const registers = await getCashRegistersAction(input.storeId);

  if (registers.error || !registers.data) {
    throw new Error(
      registers.error?.message ??
        "No se pudo cargar las cajas para buscar la sesión abierta.",
    );
  }

  const registerPool = input.cashRegisterId
    ? registers.data.filter((register) => register.id === input.cashRegisterId)
    : registers.data.filter((register) => register.is_active);

  if (!registerPool.length) {
    return {
      has_open_cash_session: false,
      internal_cash_session_id: null,
      internal_cash_register_id: input.cashRegisterId ?? null,
      message: "No hay cajas registradoras disponibles para consultar.",
    };
  }

  const sessionResults = await Promise.all(
    registerPool.map(async (register) => {
      const result = await getOpenCashSessionAction({
        storeId: input.storeId,
        cashRegisterId: register.id,
        environment: input.environment,
      });

      return {
        register,
        result,
      };
    }),
  );

  const firstError = sessionResults.find(({ result }) => result.error)?.result.error;
  const openSessionEntry = sessionResults.find(
    ({ result }) => result.data?.status === "SESSION_OPEN",
  );

  if (!openSessionEntry) {
    if (firstError) {
      throw new Error(
        firstError.message ?? "No se pudo verificar la sesión de caja abierta.",
      );
    }

    return {
      has_open_cash_session: false,
      internal_cash_session_id: null,
      internal_cash_register_id: input.cashRegisterId ?? null,
      message: "No hay sesiones de caja abiertas en este momento.",
    };
  }

  const session = openSessionEntry.result.data!;

  return {
    has_open_cash_session: true,
    internal_cash_session_id: session.session_id,
    internal_cash_register_id: openSessionEntry.register.id,
    cash_register_name: openSessionEntry.register.name ?? null,
    status: session.status,
    opened_at: session.opened_at,
  };
}

export async function listInvoicesTool(input: {
  storeId: string;
  environment: Environment;
  status?: string | null;
  saleId?: string | null;
  search?: string | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  limit?: number;
  offset?: number;
}) {
  const result = await getElectronicInvoicesAction({
    storeId: input.storeId,
    environment: input.environment,
    status: input.status ?? null,
    saleId: input.saleId ?? null,
    search: input.search ?? null,
    dateFrom: input.dateFrom ?? null,
    dateTo: input.dateTo ?? null,
    limit: input.limit ?? 10,
    offset: input.offset ?? 0,
  });

  if (result.error) {
    throw new Error(result.error.message ?? "No se pudo cargar facturas.");
  }

  return serializeForAssistant({
    total_count: toCount(result.data[0]?.total_count ?? 0),
    items: result.data.map((invoice) => ({
      internal_invoice_id: invoice.id,
      internal_sale_id: invoice.sale_id,
      sale_number: invoice.sale_number ?? null,
      status: invoice.status,
      invoice_number: invoice.invoice_number,
      fiscal_uid: invoice.fiscal_uid,
      customer_name: invoice.customer_name ?? null,
      customer_email: invoice.customer_email ?? null,
      total_amount: invoice.total_amount ?? invoice.sale_total ?? null,
      dian_status: invoice.dian_status ?? null,
      error_code: invoice.error_code,
      error_message: invoice.error_message,
      issue_date: invoice.issue_date ?? null,
      validated_at: invoice.validated_at,
      created_at: invoice.created_at ?? null,
    })),
  });
}

export async function getFailedInvoicesTool(input: {
  storeId: string;
  environment: Environment;
  limit?: number;
}) {
  return listInvoicesTool({
    storeId: input.storeId,
    environment: input.environment,
    status: "failed",
    limit: input.limit ?? 10,
  });
}

export async function getInventoryOverviewTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  lowStockThreshold?: number;
}) {
  const result = await getInventoryOverviewAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
    lowStockThreshold: input.lowStockThreshold,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el overview de inventario.",
    );
  }

  return {
    ...result.data,
    has_products: result.data.total_products > 0,
  };
}

export async function getProductSalesSummaryTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  internalProductId: string;
  range?: Range;
}) {
  const result = await getProductSalesSummaryAction({
    storeId: input.storeId,
    environment: input.environment,
    productId: input.internalProductId,
    actorEmployeeId: input.employeeId,
    range: input.range,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar ventas del producto.",
    );
  }

  return {
    internal_product_id: result.data.product_id,
    product_name: result.data.product_name,
    sku: result.data.sku,
    units_sold: result.data.units_sold,
    gross_revenue: result.data.gross_revenue,
    sales_count: result.data.sales_count,
    avg_sale_price: result.data.avg_sale_price,
    last_sale_at: result.data.last_sale_at,
    first_sale_at: result.data.first_sale_at,
    refund_units: result.data.refund_units,
    refund_amount: result.data.refund_amount,
  };
}

export async function getDeadStockProductsTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  daysWithoutSales?: number;
  limit?: number;
}) {
  const result = await getDeadStockProductsAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
    daysWithoutSales: input.daysWithoutSales,
    limit: input.limit,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar productos sin movimiento.",
    );
  }

  return serializeForAssistant(
    result.data.map((product) => ({
      internal_product_id: product.product_id,
      product_name: product.product_name,
      sku: product.sku,
      on_hand: product.on_hand,
      cost_price: product.cost_price,
      inventory_cost_value: product.inventory_cost_value,
      last_sale_at: product.last_sale_at,
      days_without_sales: product.days_without_sales,
      created_at: product.created_at,
    })),
  );
}

export async function getTopCustomersTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  range?: Range;
  limit?: number;
}) {
  const result = await getTopCustomersAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
    range: input.range,
    limit: input.limit,
  });

  if (result.error || !result.data) {
    throw new Error(result.error?.message ?? "No se pudo cargar top clientes.");
  }

  return serializeForAssistant(
    result.data.map((customer) => ({
      internal_customer_id: customer.customer_id,
      customer_name: customer.customer_name,
      customer_phone: customer.customer_phone,
      customer_email: customer.customer_email,
      sales_count: customer.sales_count,
      total_spent: customer.total_spent,
      avg_ticket: customer.avg_ticket,
      last_purchase_at: customer.last_purchase_at,
    })),
  );
}

export async function getCustomerPurchaseSummaryTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  internalCustomerId: string;
}) {
  const result = await getCustomerPurchaseSummaryAction({
    customerId: input.internalCustomerId,
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar resumen de compras del cliente.",
    );
  }

  return {
    internal_customer_id: result.data.customer_id,
    customer_name: result.data.customer_name,
    sales_count: result.data.sales_count,
    total_spent: result.data.total_spent,
    avg_ticket: result.data.avg_ticket,
    last_purchase_at: result.data.last_purchase_at,
    first_purchase_at: result.data.first_purchase_at,
    favorite_product_name: result.data.favorite_product_name,
    favorite_product_sku: result.data.favorite_product_sku,
  };
}

export async function getEmployeeSalesSummaryTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  internalEmployeeId: string;
  range?: Range;
}) {
  const result = await getEmployeeSalesSummaryAction({
    employeeId: input.internalEmployeeId,
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
    range: input.range,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar resumen de ventas del empleado.",
    );
  }

  return {
    internal_employee_id: result.data.employee_id,
    employee_name: result.data.employee_name,
    role: result.data.role,
    sales_count: result.data.sales_count,
    total_sales: result.data.total_sales,
    products_sold: result.data.products_sold,
    avg_ticket: result.data.avg_ticket,
    total_profit: result.data.total_profit,
    last_sale_at: result.data.last_sale_at,
  };
}

export async function getCashSessionDetailTool(input: {
  environment: Environment;
  employeeId: string;
  internalCashSessionId: string;
}) {
  const result = await getCashSessionDetailAction({
    cashSessionId: input.internalCashSessionId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar detalle de la sesión de caja.",
    );
  }

  return {
    internal_cash_session_id: result.data.session_id,
    internal_cash_register_id: result.data.cash_register_id,
    cash_register_name: result.data.cash_register_name,
    status: result.data.status,
    opened_at: result.data.opened_at,
    closed_at: result.data.closed_at,
    opened_by_employee_name: result.data.opened_by_employee_name,
    closed_by_employee_name: result.data.closed_by_employee_name,
    opening_cash: result.data.opening_cash,
    closing_cash: result.data.closing_cash,
    expected_cash: result.data.expected_cash,
    cash_variance: result.data.cash_variance,
    total_sales_count: result.data.total_sales_count,
    total_sales_amount: result.data.total_sales_amount,
    cash_sales_amount: result.data.cash_sales_amount,
    card_sales_amount: result.data.card_sales_amount,
    mixed_sales_amount: result.data.mixed_sales_amount,
    refunds_count: result.data.refunds_count,
    refunds_amount: result.data.refunds_amount,
    notes: result.data.notes,
  };
}

export async function getSalesOverviewTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
  range?: Range;
  timezone?: string | null;
}) {
  const result = await getSalesOverviewAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
    range: input.range,
  });

  if (result.error || !result.data) {
    throw new Error(result.error?.message ?? "No se pudo cargar overview de ventas.");
  }

  return {
    ...result.data,
    best_sale_hour_label: formatHour12(result.data.best_sale_hour),
    timezone: input.timezone ?? null,
  };
}

export async function getProfitSummaryTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
}) {
  const result = await getDashboardSummary(
    input.storeId,
    input.environment,
    input.employeeId,
  );

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar el resumen de ganancias.",
    );
  }

  const summary = result.data as any;

  return {
    environment: input.environment,
    period: summary.period ?? null,
    total_sales: summary.total_sales ?? null,
    products_sold: summary.products_sold ?? null,
    best_selling_product: summary.best_selling_product ?? null,
    total_profit: summary.total_profit ?? null,
  };
}

export async function getBusinessSummaryTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
}) {
  const [operational, inventory, profit] = await Promise.all([
    getStoreOperationalOverviewTool(input),
    getInventoryOverviewTool(input),
    getProfitSummaryTool(input),
  ]);

  return {
    environment: input.environment,
    operational,
    inventory,
    profit,
  };
}

export async function getFiscalOverviewTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
}) {
  const result = await getFiscalOverviewAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
  });

  if (result.error || !result.data) {
    throw new Error(result.error?.message ?? "No se pudo cargar overview fiscal.");
  }

  return result.data;
}

export async function getStoreOperationalOverviewTool(input: {
  storeId: string;
  environment: Environment;
  employeeId: string;
}) {
  const result = await getStoreOperationalOverviewAction({
    storeId: input.storeId,
    environment: input.environment,
    actorEmployeeId: input.employeeId,
  });

  if (result.error || !result.data) {
    throw new Error(
      result.error?.message ?? "No se pudo cargar overview operacional de la tienda.",
    );
  }

  return {
    internal_store_id: result.data.store_id,
    store_name: result.data.store_name,
    environment: result.data.environment,
    currency_code: result.data.currency_code,
    timezone: result.data.timezone,
    product_count: result.data.product_count,
    customer_count: result.data.customer_count,
    employee_count: result.data.employee_count,
    open_cash_session_count: result.data.open_cash_session_count,
    has_open_cash_session: result.data.open_cash_session_count > 0,
    today_sales_count: result.data.today_sales_count,
    today_sales_total: result.data.today_sales_total,
  };
}

export async function getSubscriptionOverviewTool(input: {
  employeeId: string;
}) {
  const result = await getMySubscriptionAction(input.employeeId);

  if (result.error || !result.data) {
    throw new Error(result.error ?? "No se pudo cargar la suscripción.");
  }

  return result.data;
}

export async function getPlanUsageTool(input: { employeeId: string }) {
  const result = await getPlanUsageByEmployeeAction(input.employeeId);

  if (result.error || !result.data) {
    throw new Error(result.error ?? "No se pudo cargar el uso del plan.");
  }

  return result.data;
}
