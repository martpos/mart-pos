import {
  CO_TRIBUTES,
  getCoReferenceCodesByCategory,
} from "@/data/fiscal-catalogs";

export const IDENTIFICATION_DOCUMENT_OPTIONS = getCoReferenceCodesByCategory(
  "identification_document_type",
).map((item) => ({
  value: item.code,
  label: `${item.code} - ${item.name}`,
}));

export const ORGANIZATION_TYPE_OPTIONS = getCoReferenceCodesByCategory(
  "organization_type",
).map((item) => ({
  value: item.code,
  label: `${item.code} - ${item.name}`,
}));

export const TRIBUTE_OPTIONS = CO_TRIBUTES.map((item) => ({
  value: String(item.id),
  label: `${item.code} - ${item.name}`,
}));

export const COMMON_FISCAL_RESPONSIBILITIES = [
  { value: "R-99-PN", label: "R-99-PN" },
  { value: "O-13", label: "O-13" },
  { value: "O-15", label: "O-15" },
] as const;
