export type FactusEnvironment = "sandbox" | "production";

export type FactusInvoicePayload = {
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
    measure_unit_code?: string | null;
    unit_measure_code?: string | null;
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

export type FactusCreditNotePayload = {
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
    measure_unit_code?: string | null;
    unit_measure_code?: string | null;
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

export type FactusApiResponse<TData> = {
  status?: string;
  message?: string;
  data?: TData;
  errors?: Array<{
    code?: string | number;
    message?: string;
    detail?: string;
  }>;
};

export type FactusBillResponseData = {
  bill?: {
    id?: number;
    number?: string;
    cufe?: string;
  };
};

export type FactusCreditNoteResponseData = {
  credit_note?: {
    id?: number;
    number?: string;
    cude?: string;
  };
};

export type FactusMunicipality = {
  id: number;
  code?: string;
  name: string;
  department?: string;
};

export type FactusUnitMeasure = {
  id: number;
  code?: string;
  name: string;
};

export type FactusAcquirerData = {
  identificationDocumentId: string;
  identificationNumber: string;
  name: string | null;
  email: string | null;
};
