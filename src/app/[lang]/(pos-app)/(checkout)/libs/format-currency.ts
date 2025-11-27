export const formatCurrency = (
  value: number,
  currency: string = "USD",
  locale?: string
) => {
  try {
    return new Intl.NumberFormat(locale || "es", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)}`;
  }
};
