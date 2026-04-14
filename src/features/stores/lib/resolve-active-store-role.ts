export type EmployeeRole = "owner" | "admin" | "cashier";

export function isEmployeeRole(value: unknown): value is EmployeeRole {
  return value === "owner" || value === "admin" || value === "cashier";
}

export function resolveActiveStoreRole(
  activeRole: unknown,
  fallbackRoles: readonly unknown[] = [],
): EmployeeRole | null {
  if (isEmployeeRole(activeRole)) {
    return activeRole;
  }

  if (fallbackRoles.length !== 1) {
    return null;
  }

  return isEmployeeRole(fallbackRoles[0]) ? fallbackRoles[0] : null;
}
