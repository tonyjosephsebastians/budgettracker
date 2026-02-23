const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function numberToCents(amount: number): number {
  return Math.round(amount * 100);
}

export function centsToNumber(cents: number): number {
  return cents / 100;
}

export function centsToUsd(cents: number): string {
  return usdFormatter.format(centsToNumber(cents));
}

export function centsToInputValue(cents: number): string {
  return centsToNumber(cents).toFixed(2);
}

export function parseUsdToCents(input: string): number | null {
  const normalized = input.replace(/[^0-9.-]/g, "").trim();
  if (!normalized || normalized === "." || normalized === "-" || normalized === "-.") {
    return null;
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return null;
  }

  return numberToCents(value);
}
