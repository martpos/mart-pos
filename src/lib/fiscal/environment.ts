export type FiscalEnvironment = "sandbox" | "production";

export function normalizeFiscalEnvironment(
  value?: string | null,
): FiscalEnvironment {
  return value === "production" ? "production" : "sandbox";
}
