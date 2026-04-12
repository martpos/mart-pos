export type FiscalEnvironment = "sandbox" | "production";

export type FiscalInvoicePayload = {
  numbering_range_id?: number;
  document?: string;
  reference_code: string;
  observation?: string;
  payment_form?: string;
  payment_due_date?: string;
  payment_method_code?: string | number;
  operation_type?: string;
  send_email?: boolean;
  establishment?: {
    name?: string;
    address?: string;
    phone_number?: string;
    email?: string;
    municipality_id?: number;
  };
  customer: {
    identification_document_id?: number;
    identification: string;
    dv?: string | number | null;
    company?: string;
    trade_name?: string;
    names?: string;
    address?: string;
    email?: string;
    phone?: string;
    legal_organization_id?: number;
    tribute_id?: number;
    municipality_id?: number;
  };
  items: Array<{
    code_reference: string;
    name: string;
    quantity: number;
    discount_rate?: number;
    price: number;
    tax_rate?: string;
    unit_measure_id?: number;
    standard_code_id?: number;
    is_excluded?: number;
    tribute_id?: number;
    withholding_taxes?: Array<{
      code: string | number;
      withholding_tax_rate: number;
    }>;
  }>;
};

export type FiscalCreditNotePayload = {
  numbering_range_id?: number;
  correction_concept_code: string | number;
  customization_id?: string | number;
  bill_id?: number;
  reference_code: string;
  payment_method_code?: string | number;
  send_email?: boolean;
  observation?: string;
  establishment?: {
    name?: string;
    address?: string;
    phone_number?: string;
    email?: string;
    municipality_id?: number;
  };
  customer?: {
    identification_document_id?: number;
    identification: string;
    dv?: string | number | null;
    company?: string;
    trade_name?: string;
    names?: string;
    address?: string;
    email?: string;
    phone?: string;
    legal_organization_id?: number;
    tribute_id?: number;
    municipality_id?: number;
  };
  items: Array<{
    code_reference: string;
    name: string;
    quantity: number;
    discount_rate?: number;
    price: number;
    tax_rate?: string;
    unit_measure_id?: number;
    standard_code_id?: number;
    is_excluded?: number;
    tribute_id?: number;
    withholding_taxes?: Array<{
      code: string | number;
      withholding_tax_rate: number;
    }>;
  }>;
};

export type FiscalMunicipalityCatalogRow = {
  id: number;
  code?: string;
  name: string;
  department?: string | null;
};

export type FiscalTributeCatalogRow = {
  id: number;
  code?: string;
  name: string;
};

export type FiscalNumberingRangeRow = {
  id?: number | string | null;
  // Factus API field names (used in PDF and invoice detail)
  prefix?: string | null;
  resolution_number?: string | number | null;
  from?: string | number | null;
  to?: string | number | null;
  start_date?: string | null;
  end_date?: string | null;
  current_number?: string | number | null;
  technical_key?: string | null;
  is_active?: boolean | number | null;
  document?: string | number | null;
  // Alternate field names returned by some RPC paths
  from_number?: string | number | null;
  to_number?: string | number | null;
  [key: string]: unknown;
};

export type FiscalProviderNormalizedError = {
  code: string;
  message: string;
};

export type FiscalProvider = "factus" | "siigo" | "alegra" | "custom";
