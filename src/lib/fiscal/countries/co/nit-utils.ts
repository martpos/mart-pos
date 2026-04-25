export const NIT_MIN_LENGTH = 5;
export const NIT_MAX_LENGTH = 10;
const ALPHANUMERIC_REGEX = /^[A-Za-z0-9]+$/;

export function sanitizeDigits(value: string) {
  return String(value ?? "").replace(/\D/g, "");
}

export function normalizeFiscalDocumentByType(
  documentTypeCode: string,
  documentNumber: string,
) {
  const type = String(documentTypeCode || "").trim();
  const raw = String(documentNumber || "").trim();

  // Numeric-only documents.
  if (["1", "2", "3", "6", "11"].includes(type)) {
    return sanitizeDigits(raw);
  }

  // Keep alphanumeric for foreign/passport style docs.
  return raw.replace(/\s+/g, "").toUpperCase();
}

export function calculateNitDv(nitValue: string) {
  const nit = sanitizeDigits(nitValue);
  if (!nit) return "";

  const weights = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
  const reversedDigits = nit.split("").reverse();
  const total = reversedDigits.reduce((sum, digit, index) => {
    const weight = weights[index] ?? 0;
    return sum + Number(digit) * weight;
  }, 0);

  const mod = total % 11;
  const dv = mod > 1 ? 11 - mod : mod;
  return String(dv);
}

export function validateNitBasic(nitValue: string): {
  isValid: boolean;
  error?: string;
} {
  const nit = sanitizeDigits(nitValue);

  if (!nit) {
    return { isValid: false, error: "El NIT es obligatorio" };
  }

  if (nit.length < NIT_MIN_LENGTH || nit.length > NIT_MAX_LENGTH) {
    return {
      isValid: false,
      error: `El NIT debe tener entre ${NIT_MIN_LENGTH} y ${NIT_MAX_LENGTH} dígitos`,
    };
  }

  if (/^0+$/.test(nit)) {
    return { isValid: false, error: "El NIT no puede ser todo ceros" };
  }

  if (/^(\d)\1+$/.test(nit)) {
    return {
      isValid: false,
      error: "El NIT no puede tener todos los dígitos iguales",
    };
  }

  return { isValid: true };
}

export function validateFiscalDocumentByType(input: {
  documentTypeCode: string;
  documentNumber: string;
}): { isValid: boolean; error?: string } {
  const type = String(input.documentTypeCode || "").trim();
  const value = normalizeFiscalDocumentByType(type, input.documentNumber);

  if (!type) {
    return { isValid: false, error: "Selecciona el tipo de documento" };
  }

  if (!value) {
    return { isValid: false, error: "El número de documento es obligatorio" };
  }

  if (type === "6") return validateNitBasic(value);

  // Registro civil / TI / CC / NUIP
  if (type === "1" && (value.length < 10 || value.length > 11)) {
    return { isValid: false, error: "Registro civil debe tener 10 a 11 dígitos" };
  }
  if (type === "2" && (value.length < 10 || value.length > 11)) {
    return {
      isValid: false,
      error: "Tarjeta de identidad debe tener 10 a 11 dígitos",
    };
  }
  if (type === "3" && (value.length < 6 || value.length > 10)) {
    return { isValid: false, error: "Cédula debe tener 6 a 10 dígitos" };
  }
  if (type === "11" && (value.length < 10 || value.length > 11)) {
    return { isValid: false, error: "NUIP debe tener 10 a 11 dígitos" };
  }

  // TE / CE
  if (["4", "5"].includes(type)) {
    if (!ALPHANUMERIC_REGEX.test(value)) {
      return {
        isValid: false,
        error: "Este documento solo permite letras y números",
      };
    }
    if (value.length < 6 || value.length > 12) {
      return {
        isValid: false,
        error: "Este documento debe tener entre 6 y 12 caracteres",
      };
    }
  }

  // Passport / foreign / PEP / NIT otro país
  if (["7", "8", "9", "10"].includes(type)) {
    if (!ALPHANUMERIC_REGEX.test(value)) {
      return {
        isValid: false,
        error: "Este documento solo permite letras y números",
      };
    }
    if (value.length < 3 || value.length > 20) {
      return {
        isValid: false,
        error: "Este documento debe tener entre 3 y 20 caracteres",
      };
    }
  }

  return { isValid: true };
}
