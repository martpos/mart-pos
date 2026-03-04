export type RoleRouteAccess = {
  panel: string;
  topLevel: string[];
  storePaths: string[];
  secondaryUrls: string[];
};

const BASE_CASHIER_STORE_PATHS = [
  "/store/products",
  "/store/cash-registers",
  "/store/employees",
] as const;

export const ROLE_ROUTE_ACCESS: Record<string, RoleRouteAccess> = {
  owner: {
    panel: "/store/dashboard",
    topLevel: ["/sell", "/store", "/general-settings"],
    storePaths: [
      "/store/dashboard",
      "/store/products",
      "/store/stock-movements",
      "/store/sales-history",
      "/store/cash-registers",
      "/store/electronic-invoicing",
      "/store/employees",
      "/store/clients",
      "/store/suppliers",
      "/store/settings",
    ],
    secondaryUrls: ["/support/report-bug"],
  },
  cashier: {
    panel: "/store/products",
    topLevel: ["/sell", "/store"],
    storePaths: [...BASE_CASHIER_STORE_PATHS],
    secondaryUrls: [],
  },
  admin: {
    panel: "/store/dashboard",
    topLevel: ["/sell", "/store", "/general-settings"],
    storePaths: [
      ...BASE_CASHIER_STORE_PATHS,
      "/store/dashboard",
      "/store/sales-history",
    ],
    secondaryUrls: ["/support/report-bug"],
  },
};

export function getRoleRouteAccess(role?: string | null): RoleRouteAccess {
  return (
    ROLE_ROUTE_ACCESS[role ?? ""] ?? {
      panel: "/store/dashboard",
      topLevel: ["/sell"],
      storePaths: [],
      secondaryUrls: [],
    }
  );
}

export function getRolePanelRoute(role?: string | null) {
  return getRoleRouteAccess(role).panel;
}
