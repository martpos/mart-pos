export const DASHBOARD_CODES = {
  SALES_UP: {
    es: "Ventas al alza",
    en: "Sales increasing",
  },
  SALES_DOWN: {
    es: "Ventas a la baja",
    en: "Sales decreasing",
  },
  NO_SALES: {
    es: "Sin ventas este mes",
    en: "No sales this month",
  },

  PRODUCTS_UP: {
    es: "Más productos vendidos",
    en: "Products increasing",
  },
  PRODUCTS_DOWN: {
    es: "Menos productos vendidos",
    en: "Products decreasing",
  },

  PROFIT_UP: {
    es: "Mayor ganancia",
    en: "Profit increasing",
  },
  PROFIT_DOWN: {
    es: "Ganancia reducida",
    en: "Profit decreasing",
  },

  BEST_SELLING_THIS_MONTH: {
    es: "Producto más vendido del mes",
    en: "Best selling product this month",
  },
  MONTH_COMPARISON: {
    es: "Comparado con el mes anterior",
    en: "Compared to last month",
  },
  HIGHEST_INVENTORY_TURNOVER: {
    es: "Mayor rotación de inventario",
    en: "Highest inventory turnover",
  },
  PROFIT_MARGIN_COMPARISON: {
    es: "Comparación del margen de ganancia",
    en: "Profit margin comparison",
  },
};

export type DashboardCode = keyof typeof DASHBOARD_CODES;

export function getDashboardText(code: DashboardCode, lang: string) {
  const c = DASHBOARD_CODES[code];
  if (!c) return code;
  return lang === "es" ? c.es : c.en;
}
