export type Customer = {
  id: string;
  store_id: string;
  business_id: string;
  full_name: string;
  phone: string;
  email: string | null;
  document_id: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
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
  documentId?: string | null;
  address?: string | null;
  notes?: string | null;
}

export interface CustomerUpdateInput {
  customerId: string;
  actorEmployeeId: string;
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  documentId?: string | null;
  address?: string | null;
  notes?: string | null;
}
