"use client";

import type { MeasureUnitCode } from "../lib/product-types";

export interface MeasureUnit {
  code: MeasureUnitCode;
  name: string;
}

export type BulkUnitOption = {
  value: MeasureUnitCode;
  label: string;
  measureUnitCode: MeasureUnitCode;
};

const DEFAULT_OPTIONS: BulkUnitOption[] = [
  { value: "unit", label: "Unidad", measureUnitCode: "unit" },
  { value: "g", label: "Gramos", measureUnitCode: "g" },
  { value: "kg", label: "Kilogramos", measureUnitCode: "kg" },
  { value: "lb", label: "Libras", measureUnitCode: "lb" },
  { value: "oz", label: "Onzas", measureUnitCode: "oz" },
  { value: "ml", label: "Mililitros", measureUnitCode: "ml" },
  { value: "l", label: "Litros", measureUnitCode: "l" },
  { value: "gal", label: "Galones", measureUnitCode: "gal" },
  { value: "cm", label: "Centímetros", measureUnitCode: "cm" },
  { value: "m", label: "Metros", measureUnitCode: "m" },
];

export function useMeasureUnits(_countryCode: string = "CO"): {
  units: BulkUnitOption[];
  isLoading: boolean;
} {
  return { units: DEFAULT_OPTIONS, isLoading: false };
}
