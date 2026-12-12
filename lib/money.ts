export function poundsToPence(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.split(".");
  const pence = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isInteger(pence) || pence <= 0 || pence > 1_000_000) return null;
  return pence;
}

export function formatGbp(pence: number): string {
  const pounds = pence / 100;
  const digits = pence % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(pounds);
}

export function formatGbpExact(pence: number): string {
  return (pence / 100).toFixed(2);
}

export function conversionRate(numerator: number, denominator: number): number | null {
  if (denominator <= 0) return null;
  return numerator / denominator;
}

export function formatRate(value: number | null): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 1 }).format(value);
}
