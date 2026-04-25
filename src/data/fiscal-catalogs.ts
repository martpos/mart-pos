import measureUnitsRaw from "@/data/co-measure-units.json";
import referenceCodesRaw from "@/data/co-reference-codes.json";
import tributesRaw from "@/data/co-tributes.json";
import type {
  FiscalMeasureUnitCatalogItem,
  FiscalMunicipalityCatalogItem,
  FiscalReferenceCodeCatalogItem,
  FiscalReferenceCodeCategory,
  FiscalTributeCatalogItem,
} from "@/types/fiscal-catalogs";

export const CO_TRIBUTES = tributesRaw as FiscalTributeCatalogItem[];
export const CO_REFERENCE_CODES =
  referenceCodesRaw as FiscalReferenceCodeCatalogItem[];
export const CO_MEASURE_UNITS =
  measureUnitsRaw as FiscalMeasureUnitCatalogItem[];

export function getCoReferenceCodesByCategory(
  category: FiscalReferenceCodeCategory,
) {
  return CO_REFERENCE_CODES.filter((item) => item.category === category);
}

export function getCoTributes() {
  return CO_TRIBUTES;
}

let municipalitiesPromise: Promise<FiscalMunicipalityCatalogItem[]> | null = null;

export async function loadCoMunicipalities() {
  municipalitiesPromise ??= import("@/data/co-municipalities.json").then(
    ({ default: municipalities }) =>
      municipalities as FiscalMunicipalityCatalogItem[],
  );

  return municipalitiesPromise;
}
