export const SUPPORTED_CURRENCIES = [
  { code: "INR", symbol: "₹", label: "INR (₹) — Indian Rupee" },
  { code: "USD", symbol: "$", label: "USD ($) — US Dollar" },
  { code: "EUR", symbol: "€", label: "EUR (€) — Euro" },
  { code: "GBP", symbol: "£", label: "GBP (£) — British Pound" },
  { code: "AED", symbol: "AED ", label: "AED — UAE Dirham" },
  { code: "SAR", symbol: "SAR ", label: "SAR — Saudi Riyal" },
  { code: "AUD", symbol: "A$", label: "AUD (A$) — Australian Dollar" },
  { code: "CAD", symbol: "C$", label: "CAD (C$) — Canadian Dollar" },
] as const;

export function getCurrencySymbol(currencyCode: string): string {
  const found = SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode);
  return found ? found.symbol : `${currencyCode} `;
}

export function formatMoney(amount: number, currencyCode = "INR"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${getCurrencySymbol(currencyCode)}${safeAmount.toFixed(2)}`;
  }
}
