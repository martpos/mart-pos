export type Customer = {
  id: string;
  store_id: string;
  environment?: "sandbox" | "production";
  business_id: string;
  country_code: string;
  full_name: string;
  legal_name: string | null;
  trade_name: string | null;
  phone: string;
  billing_phone: string | null;
  address?: string | null;
  email: string | null;
  billing_email: string | null;
  tax_id: string | null;
  country_fiscal_data: Record<string, unknown>;
  is_fiscal_complete: boolean;
  notes: string | null;
  is_active: boolean;
  total_count?: number;
  created_at: string;
  updated_at: string;
};

export interface CustomerQueryParams {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  search?: string | null;
  isActive?: boolean | null;
  limit?: number;
  offset?: number;
}

export interface CustomerCreateInput {
  storeId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  fullName: string;
  phone: string;
  countryCode: string;
  email?: string | null;
  notes?: string | null;
  legalName?: string | null;
  tradeName?: string | null;
  billingEmail?: string | null;
  billingPhone?: string | null;
  taxId?: string | null;
  countryFiscalData?: Record<string, unknown>;
  address?: string | null;
}

export interface CustomerUpdateInput {
  customerId: string;
  environment: "sandbox" | "production";
  actorEmployeeId: string;
  fullName?: string | null;
  phone?: string | null;
  countryCode?: string | null;
  email?: string | null;
  notes?: string | null;
  legalName?: string | null;
  tradeName?: string | null;
  billingEmail?: string | null;
  billingPhone?: string | null;
  taxId?: string | null;
  countryFiscalData?: Record<string, unknown>;
  address?: string | null;
}
