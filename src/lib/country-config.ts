export type CountryCode = string;

export type POSCountryConfig = {
  country: CountryCode;
  currency: string;
  locale: string;
  symbol: string;
  thousandSeparator: string;
  decimalSeparator: string;
  decimals: number;
};

export const POS_COUNTRY_CONFIG: Record<CountryCode, POSCountryConfig> = {
  CO: {
    country: "CO",
    currency: "COP",
    locale: "es-CO",
    symbol: "$",
    thousandSeparator: ".",
    decimalSeparator: ",",
    decimals: 2,
  },
  US: {
    country: "US",
    currency: "USD",
    locale: "en-US",
    symbol: "$",
    thousandSeparator: ",",
    decimalSeparator: ".",
    decimals: 2,
  },
  MX: {
    country: "MX",
    currency: "MXN",
    locale: "es-MX",
    symbol: "$",
    thousandSeparator: ",",
    decimalSeparator: ".",
    decimals: 2,
  },
  CL: {
    country: "CL",
    currency: "CLP",
    locale: "es-CL",
    symbol: "$",
    thousandSeparator: ".",
    decimalSeparator: ",",
    decimals: 0,
  },
  AR: {
    country: "AR",
    currency: "ARS",
    locale: "es-AR",
    symbol: "$",
    thousandSeparator: ".",
    decimalSeparator: ",",
    decimals: 2,
  },
  ES: {
    country: "ES",
    currency: "EUR",
    locale: "es-ES",
    symbol: "€",
    thousandSeparator: ".",
    decimalSeparator: ",",
    decimals: 2,
  },
};
