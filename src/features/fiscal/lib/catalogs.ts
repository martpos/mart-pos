export const IDENTIFICATION_DOCUMENT_OPTIONS = [
  { value: "1", label: "1 - Registro civil" },
  { value: "2", label: "2 - Tarjeta de identidad" },
  { value: "3", label: "3 - Cédula ciudadanía" },
  { value: "4", label: "4 - Tarjeta de extranjería" },
  { value: "5", label: "5 - Cédula de extranjería" },
  { value: "6", label: "6 - NIT" },
  { value: "7", label: "7 - Pasaporte" },
  { value: "8", label: "8 - Documento identificación extranjero" },
  { value: "9", label: "9 - PEP" },
  { value: "10", label: "10 - NIT otro país" },
  { value: "11", label: "11 - NUIP" },
] as const;

export const ORGANIZATION_TYPE_OPTIONS = [
  { value: "1", label: "1 - Persona jurídica" },
  { value: "2", label: "2 - Persona natural" },
] as const;

export const TRIBUTE_OPTIONS = [
  { value: "1", label: "1 - IVA (code 01)" },
  { value: "4", label: "4 - INC" },
  { value: "10", label: "10 - Timbre" },
] as const;

export const COMMON_FISCAL_RESPONSIBILITIES = [
  { value: "R-99-PN", label: "R-99-PN" },
  { value: "O-13", label: "O-13" },
  { value: "O-15", label: "O-15" },
] as const;
