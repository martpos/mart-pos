export type PostalCodePart = {
  maxLength: number;
  numericOnly: boolean;
  optional?: boolean;
  placeholder: string;
};

export type PostalCodeConfig = {
  /** Regex pattern for validation */
  pattern: RegExp;
  /** Max character length for the single input (ignored when parts is set) */
  maxLength: number;
  /** Whether to restrict input to numeric characters only (ignored when parts is set) */
  numericOnly: boolean;
  /** Human-readable format hint */
  hint: string;
  /**
   * When defined, the input is split into multiple fields joined by "-".
   * e.g. US ZIP+4: parts[0] = 5 digits, parts[1] = 4 digits (optional)
   */
  parts?: [PostalCodePart, PostalCodePart];
};

export const POSTAL_CODE_CONFIG: Record<string, PostalCodeConfig> = {
  // Americas
  AR: { pattern: /^\d{4}$|^[A-Z]\d{4}[A-Z]{3}$/i, maxLength: 8,  numericOnly: false, hint: "e.g. C1002AAB" },
  BB: { pattern: /^BB\d{5}$/i,                      maxLength: 7,  numericOnly: false, hint: "e.g. BB15015" },
  BO: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  BR: { pattern: /^\d{5}-?\d{3}$/,                  maxLength: 9,  numericOnly: false, hint: "e.g. 01310-100" },
  BS: { pattern: /^[A-Z]{2}-\d{4}$/i,               maxLength: 7,  numericOnly: false, hint: "e.g. NP-7417" },
  CA: { pattern: /^[A-Z]\d[A-Z]\d[A-Z]\d$/i,        maxLength: 6,  numericOnly: false, hint: "e.g. A1B2C3" },
  CL: { pattern: /^\d{7}$/,                          maxLength: 7,  numericOnly: true,  hint: "" },
  CO: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  CR: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  CU: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  DO: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  EC: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  GT: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  HN: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  HT: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  JM: { pattern: /^\d{2}$/,                          maxLength: 2,  numericOnly: true,  hint: "" },
  MX: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  NI: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  PA: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  PE: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  PR: {
    pattern: /^\d{5}(-\d{4})?$/,
    maxLength: 10,
    numericOnly: false,
    hint: "",
    parts: [
      { maxLength: 5, numericOnly: true, placeholder: "00000" },
      { maxLength: 4, numericOnly: true, optional: true, placeholder: "0000" },
    ],
  },
  PY: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  SV: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  TT: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  US: {
    pattern: /^\d{5}(-\d{4})?$/,
    maxLength: 10,
    numericOnly: false,
    hint: "",
    parts: [
      { maxLength: 5, numericOnly: true, placeholder: "00000" },
      { maxLength: 4, numericOnly: true, optional: true, placeholder: "0000" },
    ],
  },
  UY: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  VE: {
    pattern: /^\d{4}(-\d{4})?$/,
    maxLength: 9,
    numericOnly: false,
    hint: "",
    parts: [
      { maxLength: 4, numericOnly: true, placeholder: "0000" },
      { maxLength: 4, numericOnly: true, optional: true, placeholder: "0000" },
    ],
  },

  // Europe
  AT: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  BE: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  CH: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  CZ: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  DE: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  DK: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  ES: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  FI: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  FR: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  GB: { pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, maxLength: 8, numericOnly: false, hint: "e.g. SW1A 2AA" },
  GR: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  HU: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  IE: { pattern: /^[A-Z]\d{2}[A-Z\d]{4}$/i,         maxLength: 7,  numericOnly: false, hint: "e.g. A65F4E2" },
  IT: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  NL: { pattern: /^\d{4}[A-Z]{2}$/i,                maxLength: 6,  numericOnly: false, hint: "e.g. 1234AB" },
  NO: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  PL: { pattern: /^\d{2}-\d{3}$/,                   maxLength: 6,  numericOnly: false, hint: "e.g. 00-950" },
  PT: { pattern: /^\d{4}-\d{3}$/,                   maxLength: 8,  numericOnly: false, hint: "e.g. 1000-001" },
  RO: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  RU: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  SE: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  SK: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  TR: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  UA: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },

  // Asia & Oceania
  AU: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  BD: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  CN: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  HK: { pattern: /.*/,                               maxLength: 6,  numericOnly: false, hint: "" },
  IN: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  ID: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  JP: { pattern: /^\d{7}$/,                          maxLength: 7,  numericOnly: true,  hint: "" },
  KR: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  MY: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  NZ: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  PH: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "" },
  PK: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  SG: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  TH: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  VN: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },

  // Africa & Middle East
  AE: { pattern: /.*/,                               maxLength: 6,  numericOnly: false, hint: "" },
  EG: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  IL: { pattern: /^\d{7}$/,                          maxLength: 7,  numericOnly: true,  hint: "" },
  MA: { pattern: /^\d{5}$/,                          maxLength: 5,  numericOnly: true,  hint: "" },
  NG: { pattern: /^\d{6}$/,                          maxLength: 6,  numericOnly: true,  hint: "" },
  SA: {
    pattern: /^\d{5}(-\d{4})?$/,
    maxLength: 10,
    numericOnly: false,
    hint: "",
    parts: [
      { maxLength: 5, numericOnly: true, placeholder: "00000" },
      { maxLength: 4, numericOnly: true, optional: true, placeholder: "0000" },
    ],
  },
  ZA: { pattern: /^\d{4}$/,                          maxLength: 4,  numericOnly: true,  hint: "#### (4 dígitos)" },
};

/** Default config for countries without a specific format. */
const DEFAULT_CONFIG: PostalCodeConfig = {
  pattern: /^.{1,10}$/,
  maxLength: 10,
  numericOnly: false,
  hint: "",
};

export function getPostalCodeConfig(countryCode: string): PostalCodeConfig {
  return POSTAL_CODE_CONFIG[countryCode.toUpperCase()] ?? DEFAULT_CONFIG;
}
