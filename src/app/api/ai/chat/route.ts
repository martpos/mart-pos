import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { openai } from "@ai-sdk/openai";
import { buildAssistantSystemPrompt } from "@features/ai-assistant/lib/system-prompt";
import type { AssistantRequestContext } from "@features/ai-assistant/lib/types";
import {
  getCurrentEnvironmentTool,
  getBusinessSummaryTool,
  getCashRegistersTool,
  getOpenCashSessionTool,
  getCashSessionDetailTool,
  getCashSessionsTool,
  getCustomerCountTool,
  getCustomerDetailTool,
  getCustomerPurchaseSummaryTool,
  getDeadStockProductsTool,
  getEmployeeCountTool,
  getEmployeeRankingTool,
  getEmployeeSalesSummaryTool,
  getFailedInvoicesTool,
  getFiscalOverviewTool,
  getInventoryOverviewTool,
  getLowStockTool,
  getPlanUsageTool,
  getProfitSummaryTool,
  getProductCountTool,
  getProductDetailTool,
  getProductSalesSummaryTool,
  getProductStockMovementsTool,
  getRegisterSalesTool,
  getSaleDetailTool,
  getSalesOverviewTool,
  getSalesHistoryTool,
  getSalesRecentCalendarDaysTool,
  getSalesTodayTool,
  getSalesTrendTool,
  getSalesYesterdayTool,
  getStoreOperationalOverviewTool,
  getStoreOverviewTool,
  getSubscriptionOverviewTool,
  getTopCustomersTool,
  getTopProductsTool,
  listInvoicesTool,
  searchCustomersTool,
  searchEmployeesTool,
  searchProductsTool,
} from "@features/ai-assistant/tools/business-tools";
import { z } from "zod/v4";

export const maxDuration = 60;

const contextSchema = z.object({
  storeId: z.string().min(1),
  storeName: z.string().min(1),
  employeeId: z.string().min(1),
  employeeName: z.string().min(1),
  employeeRole: z.string().min(1),
  environment: z.enum(["sandbox", "production"]),
  countryCode: z.string().nullable().optional(),
  currencyCode: z.string().nullable().optional(),
  timezone: z.string().nullable().optional(),
  locale: z.string().nullable().optional(),
});

const requestSchema = z.object({
  messages: z.array(z.custom<UIMessage>()),
  context: contextSchema.optional(),
});

function createTools(context: AssistantRequestContext) {
  return {
    get_current_environment: tool({
      description:
        "Obtiene el entorno actual del chat seleccionado por el usuario para esta tienda: sandbox o production.",
      inputSchema: z.object({}),
      execute: async () =>
        getCurrentEnvironmentTool({
          environment: context.environment,
        }),
    }),
    get_store_overview: tool({
      description:
        "Obtiene un resumen general de la tienda activa: conteos, actividad reciente y datos básicos de configuración.",
      inputSchema: z.object({}),
      execute: async () =>
        getStoreOverviewTool({
          storeId: context.storeId,
          environment: context.environment,
        }),
    }),
    get_sales_today: tool({
      description:
        "Obtiene el resumen real del día actual de la tienda activa, incluyendo ventas, ítems vendidos, ticket promedio, mejor hora y productos destacados del día.",
      inputSchema: z.object({}),
      execute: async () => getSalesTodayTool(context),
    }),
    get_profit_summary: tool({
      description:
        "Obtiene el resumen de ganancias/utilidad del negocio en el último periodo mensual comparativo del entorno actual. Úsala para preguntas sobre ganancias, utilidad o beneficio; no la reemplaces con ventas brutas/netas.",
      inputSchema: z.object({}),
      execute: async () =>
        getProfitSummaryTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
        }),
    }),
    get_business_summary: tool({
      description:
        "Obtiene un resumen amplio del negocio en el entorno actual: overview operacional, inventario y ganancias/utilidad.",
      inputSchema: z.object({}),
      execute: async () =>
        getBusinessSummaryTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
        }),
    }),
    get_sales_yesterday: tool({
      description:
        "Lista las ventas de ayer usando el día calendario real de la tienda en su zona horaria. Úsala para preguntas como `¿qué vendí ayer?` o `muéstrame las ventas de ayer`.",
      inputSchema: z.object({
        limit: z.number().int().min(1).max(100).default(50),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({ limit, offset }) =>
        getSalesYesterdayTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          timezone: context.timezone,
          limit,
          offset,
        }),
    }),
    get_top_products: tool({
      description:
        "Obtiene los productos más vendidos de la tienda activa en un rango determinado.",
      inputSchema: z.object({
        range: z.enum(["1d", "7d", "30d", "3m"]).default("1d"),
        limit: z.number().int().min(1).max(10).default(5),
      }),
      execute: async ({ range, limit }) =>
        getTopProductsTool({ ...context, range, limit }),
    }),
    get_product_count: tool({
      description:
        "Cuenta cuántos productos tiene la tienda activa en el entorno actual.",
      inputSchema: z.object({}),
      execute: async () =>
        getProductCountTool({
          storeId: context.storeId,
          environment: context.environment,
        }),
    }),
    get_low_stock: tool({
      description: "Lista productos con stock bajo para la tienda activa.",
      inputSchema: z.object({
        threshold: z.number().int().min(1).max(100).default(10),
      }),
      execute: async ({ threshold }) =>
        getLowStockTool({ ...context, threshold }),
    }),
    search_products: tool({
      description: "Busca productos de la tienda activa por nombre o SKU.",
      inputSchema: z.object({
        query: z.string().min(1),
        limit: z.number().int().min(1).max(10).default(8),
      }),
      execute: async ({ query, limit }) =>
        searchProductsTool({
          storeId: context.storeId,
          environment: context.environment,
          search: query,
          limit,
        }),
    }),
    get_product_detail: tool({
      description:
        "Obtiene el detalle más completo que haya del producto buscado por nombre, SKU o ID interno. Incluye precio, costo, estado, stock y datos operativos del producto.",
      inputSchema: z.object({
        query: z.string().min(1).optional(),
        internalProductId: z.string().min(1).optional(),
      }),
      execute: async ({ query, internalProductId }) =>
        getProductDetailTool({
          storeId: context.storeId,
          environment: context.environment,
          query,
          internalProductId,
        }),
    }),
    get_product_stock_movements: tool({
      description:
        "Obtiene movimientos de stock de un producto específico por su ID interno.",
      inputSchema: z.object({
        internalProductId: z.string().min(1),
        type: z.enum(["all", "in", "out", "adjust"]).default("all"),
        limit: z.number().int().min(1).max(50).default(20),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({ internalProductId, type, limit, offset }) =>
        getProductStockMovementsTool({
          storeId: context.storeId,
          environment: context.environment,
          internalProductId,
          type,
          limit,
          offset,
        }),
    }),
    get_inventory_overview: tool({
      description:
        "Obtiene un resumen agregado del inventario actual de la tienda activa, incluyendo total de productos, productos activos/inactivos, públicos y conteos de stock.",
      inputSchema: z.object({
        lowStockThreshold: z.number().positive().default(10),
      }),
      execute: async ({ lowStockThreshold }) =>
        getInventoryOverviewTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          lowStockThreshold,
        }),
    }),
    get_product_sales_summary: tool({
      description:
        "Obtiene el resumen de ventas de un producto específico por su ID interno.",
      inputSchema: z.object({
        internalProductId: z.string().min(1),
        range: z.enum(["1d", "7d", "30d", "3m"]).default("30d"),
      }),
      execute: async ({ internalProductId, range }) =>
        getProductSalesSummaryTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          internalProductId,
          range,
        }),
    }),
    get_dead_stock_products: tool({
      description:
        "Lista productos con stock que no han tenido ventas recientes.",
      inputSchema: z.object({
        daysWithoutSales: z.number().int().min(1).default(30),
        limit: z.number().int().min(1).max(100).default(50),
      }),
      execute: async ({ daysWithoutSales, limit }) =>
        getDeadStockProductsTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          daysWithoutSales,
          limit,
        }),
    }),
    get_sales_history: tool({
      description:
        "Lista ventas de la tienda activa con filtros por fecha, estado o texto. También puede resolver días calendario relativos de la tienda, como ayer o los últimos 3 días. Si no envías fechas, la tool aplica un rango reciente por defecto y lo devuelve en la respuesta.",
      inputSchema: z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        calendarDays: z.number().int().min(1).max(30).optional(),
        endDayOffset: z.number().int().min(0).max(30).optional(),
        status: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().int().min(1).max(50).default(10),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({
        startDate,
        endDate,
        calendarDays,
        endDayOffset,
        status,
        search,
        limit,
        offset,
      }) =>
        getSalesHistoryTool({
          ...context,
          startDate,
          endDate,
          calendarDays,
          endDayOffset,
          status,
          search,
          limit,
          offset,
        }),
    }),
    get_sales_recent_calendar_days: tool({
      description:
        "Lista ventas usando una ventana de días calendario reales de la tienda, útil para preguntas como `últimos 3 días`, `últimos 7 días` o ventanas relativas similares.",
      inputSchema: z.object({
        calendarDays: z.number().int().min(1).max(30),
        endDayOffset: z.number().int().min(0).max(30).default(0),
        limit: z.number().int().min(1).max(100).default(100),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({ calendarDays, endDayOffset, limit, offset }) =>
        getSalesRecentCalendarDaysTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          timezone: context.timezone,
          calendarDays,
          endDayOffset,
          limit,
          offset,
        }),
    }),
    get_sale_detail: tool({
      description:
        "Obtiene el detalle de una venta por número de venta exacto o ID interno exacto. Si solo tienes una referencia textual o no exacta, usa primero `get_sales_history` con `search`.",
      inputSchema: z.object({
        internalSaleId: z.string().min(1).optional(),
        saleNumber: z.number().int().positive().optional(),
      }),
      execute: async ({ internalSaleId, saleNumber }) =>
        getSaleDetailTool({
          ...context,
          internalSaleId,
          saleNumber,
        }),
    }),
    get_sales_trend: tool({
      description:
        "Obtiene eventos y tendencia de ventas del rango solicitado para identificar comportamiento por fecha y hora.",
      inputSchema: z.object({
        range: z.enum(["1h", "1d", "7d", "30d", "3m"]).default("30d"),
      }),
      execute: async ({ range }) =>
        getSalesTrendTool({
          ...context,
          range,
        }),
    }),
    get_customer_count: tool({
      description:
        "Cuenta cuántos clientes tiene la tienda activa, con opción de filtrar por activos.",
      inputSchema: z.object({
        isActive: z.boolean().optional(),
      }),
      execute: async ({ isActive }) =>
        getCustomerCountTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          isActive,
        }),
    }),
    search_customers: tool({
      description:
        "Busca clientes por nombre, teléfono o email dentro de la tienda activa. Úsala también cuando el nombre parezca numérico, por ejemplo `123`.",
      inputSchema: z.object({
        query: z.string().min(1),
        isActive: z.boolean().optional(),
        limit: z.number().int().min(1).max(20).default(8),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({ query, isActive, limit, offset }) =>
        searchCustomersTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          query,
          isActive,
          limit,
          offset,
        }),
    }),
    get_customer_detail: tool({
      description:
        "Obtiene el detalle completo de un cliente por su ID interno.",
      inputSchema: z.object({
        internalCustomerId: z.string().min(1),
      }),
      execute: async ({ internalCustomerId }) =>
        getCustomerDetailTool({
          environment: context.environment,
          employeeId: context.employeeId,
          internalCustomerId,
        }),
    }),
    get_top_customers: tool({
      description:
        "Obtiene el ranking de clientes que más han comprado en la tienda activa.",
      inputSchema: z.object({
        range: z.enum(["1d", "7d", "30d", "3m"]).default("30d"),
        limit: z.number().int().min(1).max(20).default(10),
      }),
      execute: async ({ range, limit }) =>
        getTopCustomersTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          range,
          limit,
        }),
    }),
    get_customer_purchase_summary: tool({
      description:
        "Obtiene el resumen histórico de compras de un cliente por su ID interno.",
      inputSchema: z.object({
        internalCustomerId: z.string().min(1),
      }),
      execute: async ({ internalCustomerId }) =>
        getCustomerPurchaseSummaryTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          internalCustomerId,
        }),
    }),
    get_employee_count: tool({
      description:
        "Cuenta empleados de la tienda activa; puede limitarse a solo los activos.",
      inputSchema: z.object({
        activeOnly: z.boolean().default(false),
      }),
      execute: async ({ activeOnly }) =>
        getEmployeeCountTool({
          storeId: context.storeId,
          activeOnly,
        }),
    }),
    search_employees: tool({
      description:
        "Busca empleados por nombre, email, rol o teléfono dentro de la tienda activa.",
      inputSchema: z.object({
        query: z.string().optional(),
        activeOnly: z.boolean().default(false),
      }),
      execute: async ({ query, activeOnly }) =>
        searchEmployeesTool({
          storeId: context.storeId,
          query,
          activeOnly,
        }),
    }),
    get_employee_ranking: tool({
      description:
        "Obtiene un ranking comparativo de ventas por empleado para la tienda activa.",
      inputSchema: z.object({
        range: z.enum(["1d", "7d", "30d", "3m"]).default("30d"),
      }),
      execute: async ({ range }) =>
        getEmployeeRankingTool({
          ...context,
          range,
        }),
    }),
    get_employee_sales_summary: tool({
      description:
        "Obtiene el resumen de ventas de un empleado específico por su ID interno.",
      inputSchema: z.object({
        internalEmployeeId: z.string().min(1),
        range: z.enum(["1d", "7d", "30d", "3m"]).default("30d"),
      }),
      execute: async ({ internalEmployeeId, range }) =>
        getEmployeeSalesSummaryTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          internalEmployeeId,
          range,
        }),
    }),
    get_cash_registers: tool({
      description: "Lista las cajas registradoras de la tienda activa.",
      inputSchema: z.object({}),
      execute: async () =>
        getCashRegistersTool({
          storeId: context.storeId,
        }),
    }),
    get_open_cash_session: tool({
      description:
        "Busca la sesión de caja actualmente abierta. Úsala para preguntas como `¿hay una caja abierta?`, `muéstramela` o `qué caja está abierta ahora`.",
      inputSchema: z.object({
        cashRegisterId: z.string().optional(),
      }),
      execute: async ({ cashRegisterId }) =>
        getOpenCashSessionTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          cashRegisterId,
        }),
    }),
    get_cash_sessions: tool({
      description:
        "Lista sesiones de caja con filtros por estado, caja, fechas o texto. Si no envías fechas, la tool aplica un rango reciente por defecto y lo devuelve en la respuesta.",
      inputSchema: z.object({
        cashRegisterId: z.string().optional(),
        status: z.string().optional(),
        search: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        limit: z.number().int().min(1).max(50).default(10),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({
        cashRegisterId,
        status,
        search,
        startDate,
        endDate,
        limit,
        offset,
      }) =>
        getCashSessionsTool({
          ...context,
          cashRegisterId,
          status,
          search,
          startDate,
          endDate,
          limit,
          offset,
        }),
    }),
    get_register_sales: tool({
      description:
        "Lista ventas de una caja o sesión de caja específica usando IDs internos.",
      inputSchema: z.object({
        internalCashRegisterId: z.string().min(1),
        internalCashSessionId: z.string().optional(),
        invoiceId: z.number().int().optional(),
        limit: z.number().int().min(1).max(50).default(10),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({
        internalCashRegisterId,
        internalCashSessionId,
        invoiceId,
        limit,
        offset,
      }) =>
        getRegisterSalesTool({
          employeeId: context.employeeId,
          internalCashRegisterId,
          internalCashSessionId,
          invoiceId,
          limit,
          offset,
        }),
    }),
    get_cash_session_detail: tool({
      description:
        "Obtiene el detalle completo de una sesión de caja por su ID interno.",
      inputSchema: z.object({
        internalCashSessionId: z.string().min(1),
      }),
      execute: async ({ internalCashSessionId }) =>
        getCashSessionDetailTool({
          environment: context.environment,
          employeeId: context.employeeId,
          internalCashSessionId,
        }),
    }),
    list_invoices: tool({
      description:
        "Lista facturas electrónicas por estado, fechas, texto o venta.",
      inputSchema: z.object({
        status: z.string().optional(),
        saleId: z.string().optional(),
        search: z.string().optional(),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
        limit: z.number().int().min(1).max(50).default(10),
        offset: z.number().int().min(0).default(0),
      }),
      execute: async ({
        status,
        saleId,
        search,
        dateFrom,
        dateTo,
        limit,
        offset,
      }) =>
        listInvoicesTool({
          storeId: context.storeId,
          environment: context.environment,
          status,
          saleId,
          search,
          dateFrom,
          dateTo,
          limit,
          offset,
        }),
    }),
    get_failed_invoices: tool({
      description:
        "Lista facturas electrónicas fallidas de la tienda activa.",
      inputSchema: z.object({
        limit: z.number().int().min(1).max(50).default(10),
      }),
      execute: async ({ limit }) =>
        getFailedInvoicesTool({
          storeId: context.storeId,
          environment: context.environment,
          limit,
        }),
    }),
    get_sales_overview: tool({
      description:
        "Obtiene un overview agregado de ventas para la tienda activa en un rango dado. Para preguntas de hoy usa `range: \"1d\"`; incluye `best_sale_hour` y `best_sale_hour_label`.",
      inputSchema: z.object({
        range: z.enum(["1d", "7d", "30d", "3m"]).default("30d"),
      }),
      execute: async ({ range }) =>
        getSalesOverviewTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
          range,
          timezone: context.timezone,
        }),
    }),
    get_fiscal_overview: tool({
      description:
        "Obtiene un resumen fiscal agregado de facturas y montos facturados.",
      inputSchema: z.object({}),
      execute: async () =>
        getFiscalOverviewTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
        }),
    }),
    get_store_operational_overview: tool({
      description:
        "Obtiene un overview operacional corto de la tienda activa para el entorno actual, incluyendo conteos base, ventas de hoy y si hay cajas abiertas.",
      inputSchema: z.object({}),
      execute: async () =>
        getStoreOperationalOverviewTool({
          storeId: context.storeId,
          environment: context.environment,
          employeeId: context.employeeId,
        }),
    }),
    get_subscription_overview: tool({
      description:
        "Obtiene el estado de la suscripción actual del negocio y su plan.",
      inputSchema: z.object({}),
      execute: async () =>
        getSubscriptionOverviewTool({
          employeeId: context.employeeId,
        }),
    }),
    get_plan_usage: tool({
      description:
        "Obtiene el uso actual del plan: productos, empleados, clientes, ventas y límites.",
      inputSchema: z.object({}),
      execute: async () =>
        getPlanUsageTool({
          employeeId: context.employeeId,
        }),
    }),
  };
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      {
        error:
          "Missing OPENAI_API_KEY. Add it to your environment before using Mart POS AI.",
      },
      { status: 503 },
    );
  }

  const json = await request.json();
  const parsed = requestSchema.safeParse(json);

  if (!parsed.success) {
    return Response.json(
      {
        error: "Invalid chat request payload.",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const { messages, context } = parsed.data;

  if (!context) {
    return Response.json(
      {
        error: "Missing assistant context.",
        details:
          "The chat request requires store and employee context before invoking tools.",
      },
      { status: 400 },
    );
  }

  const tools = createTools(context);

  const result = streamText({
    model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
    system: buildAssistantSystemPrompt(context),
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: stepCountIs(5),
  });

  return createUIMessageStreamResponse({ stream: result.toUIMessageStream() });
}
