export type Customer = {
  id: string;
  store_id: string;
  business_id: string;
  full_name: string;
  legal_name: string | null;
  trade_name: string | null;
  phone: string;
  billing_phone: string | null;
  address?: string | null;
  email: string | null;
  billing_email: string | null;
  document_type_code: string | null;
  document_number: string | null;
  dv: string | null;
  municipality_id: number | null;
  organization_type_id: number | null;
  tribute_id: number | null;
  fiscal_responsibilities: unknown[] | null;
  is_fiscal_complete: boolean;
  notes: string | null;
  is_active: boolean;
  total_count?: number;
  created_at: string;
  updated_at: string;
};

export interface CustomerQueryParams {
  storeId: string;
  actorEmployeeId: string;
  search?: string | null;
  isActive?: boolean | null;
  limit?: number;
  offset?: number;
}

export interface CustomerCreateInput {
  storeId: string;
  actorEmployeeId: string;
  fullName: string;
  phone: string;
  email?: string | null;
  legalName?: string | null;
  tradeName?: string | null;
  billingEmail?: string | null;
  billingPhone?: string | null;
  address?: string | null;
  documentTypeCode?: string | null;
  documentNumber?: string | null;
  dv?: string | null;
  municipalityId?: number | null;
  organizationTypeId?: number | null;
  tributeId?: number | null;
  fiscalResponsibilities?: unknown[] | null;
  notes?: string | null;
}

export interface CustomerUpdateInput {
  customerId: string;
  actorEmployeeId: string;
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  legalName?: string | null;
  tradeName?: string | null;
  billingEmail?: string | null;
  billingPhone?: string | null;
  address?: string | null;
  documentTypeCode?: string | null;
  documentNumber?: string | null;
  dv?: string | null;
  municipalityId?: number | null;
  organizationTypeId?: number | null;
  tributeId?: number | null;
  fiscalResponsibilities?: unknown[] | null;
  notes?: string | null;
}
