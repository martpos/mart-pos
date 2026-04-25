export type FiscalReferenceCodeCategory =
  | "invoice_document_code"
  | "invoice_operation_type"
  | "credit_note_correction_concept"
  | "credit_note_customization_id"
  | "product_standard_code"
  | "identification_document_type"
  | "organization_type"
  | "payment_form";

export interface FiscalTributeCatalogItem {
  id: number;
  code: string;
  name: string;
}

export interface FiscalReferenceCodeCatalogItem {
  category: FiscalReferenceCodeCategory;
  code: string;
  name: string;
}

export interface FiscalMeasureUnitCatalogItem {
  id: number;
  code: string;
  name: string;
}

export interface FiscalMunicipalityCatalogItem {
  id: number;
  name: string;
  department: string;
  code: string;
}
