const stripeTwoDecimalCurrencies = new Set(["ISK", "UGX"]);

export function getCurrencyMinorUnitDigits(currency: string) {
  const code = currency.toUpperCase();
  try {
    const digits = new Intl.NumberFormat("en", {
      style: "currency",
      currency: code
    }).resolvedOptions().maximumFractionDigits ?? 2;
    return stripeTwoDecimalCurrencies.has(code) ? 2 : digits;
  } catch (error) {
    if (error instanceof RangeError) throw new Error(`Unsupported currency code: ${currency}.`);
    throw error;
  }
}

export function getCurrencyMinorUnitMultiplier(currency: string) {
  return 10 ** getCurrencyMinorUnitDigits(currency);
}

export function formatCurrencyMinorAmount(amount: number, currency: string) {
  const code = currency.toUpperCase();
  const fractionDigits = getCurrencyMinorUnitDigits(code);
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: code,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(amount / getCurrencyMinorUnitMultiplier(code));
}
