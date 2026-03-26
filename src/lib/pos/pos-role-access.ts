export type RoleRouteAccess = {
  panel: string;
  topLevel: string[];
  storePaths: string[];
  secondaryUrls: string[];
};

export type POSRole = "owner" | "admin" | "cashier";

export type SegmentPermissionSet = {
  view: boolean;
  create: boolean;
  update: boolean;
  deactivate: boolean;
};

export type ProductPermissions = SegmentPermissionSet & {
  stockIn: boolean;
  stockOut: boolean;
  viewCost: boolean;
  viewFullPII: boolean;
};

export type EmployeePermissions = SegmentPermissionSet & {
  changeRole: boolean;
  changePin: boolean;
  viewFullPII: boolean;
};

export type CashRegisterPermissions = SegmentPermissionSet & {
  openSession: boolean;
  closeSession: boolean;
  changePin: boolean;
  viewFullPII: boolean;
};

export type SalesPermissions = {
  view: boolean;
  create: boolean;
  cancel: boolean;
  refund: boolean;
  viewHistory: boolean;
  viewFullPII: boolean;
};

export type StorePermissions = SegmentPermissionSet & {
  updateSettings: boolean;
  manageLogo: boolean;
  viewFullPII: boolean;
};

export type CustomerPermissions = SegmentPermissionSet & {
  viewFullPII: boolean;
};

export type POSPermissionPolicy = {
  store: StorePermissions;
  products: ProductPermissions;
  employees: EmployeePermissions;
  cashRegisters: CashRegisterPermissions;
  sales: SalesPermissions;
  customers: CustomerPermissions;
};

export type PermissionSegment = keyof POSPermissionPolicy;

const BASE_CASHIER_STORE_PATHS = [
  "/store/products",
  "/store/cash-registers",
  "/store/employees",
] as const;

export const ROLE_ROUTE_ACCESS: Record<string, RoleRouteAccess> = {
  owner: {
    panel: "/store/dashboard",
    topLevel: ["/sell", "/store", "/general-settings", "/settings/printers"],
    storePaths: [
      "/store/dashboard",
      "/store/products",
      "/store/stock-movements",
      "/store/sales-history",
      "/store/cash-registers",
      "/store/electronic-invoicing",
      "/store/employees",
      "/store/customers",
      "/store/suppliers",
      "/store/settings",
    ],
    secondaryUrls: ["/support/report-bug"],
  },
  cashier: {
    panel: "/store/products",
    topLevel: ["/sell", "/store"],
    storePaths: [...BASE_CASHIER_STORE_PATHS, "/store/customers"],
    secondaryUrls: ["/support/report-bug"],
  },
  admin: {
    panel: "/store/dashboard",
    topLevel: ["/sell", "/store", "/general-settings", "/settings/printers"],
    storePaths: [
      ...BASE_CASHIER_STORE_PATHS,
      "/store/dashboard",
      "/store/sales-history",
      "/store/customers",
    ],
    secondaryUrls: ["/support/report-bug"],
  },
};

const ALL_TRUE_SEGMENT: SegmentPermissionSet = {
  view: true,
  create: true,
  update: true,
  deactivate: true,
};

export const ROLE_PERMISSION_POLICY: Record<POSRole, POSPermissionPolicy> = {
  owner: {
    store: {
      ...ALL_TRUE_SEGMENT,
      updateSettings: true,
      manageLogo: true,
      viewFullPII: true,
    },
    products: {
      ...ALL_TRUE_SEGMENT,
      stockIn: true,
      stockOut: true,
      viewCost: true,
      viewFullPII: true,
    },
    employees: {
      ...ALL_TRUE_SEGMENT,
      changeRole: true,
      changePin: true,
      viewFullPII: true,
    },
    cashRegisters: {
      ...ALL_TRUE_SEGMENT,
      openSession: true,
      closeSession: true,
      changePin: true,
      viewFullPII: true,
    },
    sales: {
      view: true,
      create: true,
      cancel: true,
      refund: true,
      viewHistory: true,
      viewFullPII: true,
    },
    customers: {
      ...ALL_TRUE_SEGMENT,
      viewFullPII: true,
    },
  },
  admin: {
    store: {
      view: true,
      create: false,
      update: true,
      deactivate: false,
      updateSettings: true,
      manageLogo: true,
      viewFullPII: true,
    },
    products: {
      view: true,
      create: true,
      update: true,
      deactivate: false,
      stockIn: true,
      stockOut: true,
      viewCost: true,
      viewFullPII: true,
    },
    employees: {
      view: true,
      create: false,
      update: false,
      deactivate: false,
      changeRole: false,
      changePin: false,
      viewFullPII: true,
    },
    cashRegisters: {
      view: true,
      create: true,
      update: false,
      deactivate: false,
      openSession: true,
      closeSession: true,
      changePin: false,
      viewFullPII: true,
    },
    sales: {
      view: true,
      create: true,
      cancel: true,
      refund: true,
      viewHistory: true,
      viewFullPII: true,
    },
    customers: {
      view: true,
      create: true,
      update: true,
      deactivate: false,
      viewFullPII: true,
    },
  },
  cashier: {
    store: {
      view: true,
      create: false,
      update: false,
      deactivate: false,
      updateSettings: false,
      manageLogo: false,
      viewFullPII: false,
    },
    products: {
      view: true,
      create: false,
      update: false,
      deactivate: false,
      stockIn: false,
      stockOut: false,
      viewCost: false,
      viewFullPII: false,
    },
    employees: {
      view: true,
      create: false,
      update: false,
      deactivate: false,
      changeRole: false,
      changePin: false,
      viewFullPII: false,
    },
    cashRegisters: {
      view: true,
      create: false,
      update: false,
      deactivate: false,
      openSession: true,
      closeSession: true,
      changePin: false,
      viewFullPII: false,
    },
    sales: {
      view: true,
      create: true,
      cancel: false,
      refund: false,
      viewHistory: false,
      viewFullPII: false,
    },
    customers: {
      view: true,
      create: true,
      update: false,
      deactivate: false,
      viewFullPII: false,
    },
  },
};

export function normalizePOSRole(role?: string | null): POSRole {
  if (role === "owner" || role === "admin" || role === "cashier") {
    return role;
  }
  return "cashier";
}

export function getRolePermissionPolicy(
  role?: string | null,
): POSPermissionPolicy {
  return ROLE_PERMISSION_POLICY[normalizePOSRole(role)];
}

export function canViewFullCustomerPII(role?: string | null): boolean {
  return getRolePermissionPolicy(role).customers.viewFullPII;
}

export function canViewFullPII(
  role: string | null | undefined,
  segment: PermissionSegment,
): boolean {
  return getRolePermissionPolicy(role)[segment].viewFullPII;
}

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
