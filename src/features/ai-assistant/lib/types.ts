export interface AssistantRequestContext {
  storeId: string;
  storeName: string;
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  environment: "sandbox" | "production";
  countryCode?: string | null;
  currencyCode?: string | null;
  timezone?: string | null;
  locale?: string | null;
}
