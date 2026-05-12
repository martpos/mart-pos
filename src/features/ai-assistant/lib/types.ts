export interface AssistantRequestContext {
  storeId: string;
  storeName: string;
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  environment: "sandbox" | "production";
  currencyCode?: string | null;
  timezone?: string | null;
  locale?: string | null;
}
