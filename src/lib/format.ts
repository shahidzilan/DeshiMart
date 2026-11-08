// Formatting helpers shared across the app.

// Bangladesh uses lakh grouping (1,00,000), same as en-IN.
const bdtNumber = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 1250 -> "৳1,250", 125000 -> "৳1,25,000" */
export function formatBDT(amount: number): string {
  return `৳${bdtNumber.format(amount)}`;
}

export const UNIT_LABELS = {
  piece: "piece",
  kg: "kg",
  gram: "gram",
  litre: "litre",
  dozen: "dozen",
} as const;

export type Unit = keyof typeof UNIT_LABELS;

/** "৳1,250 / kg" */
export function formatPricePerUnit(amount: number, unit: Unit): string {
  return `${formatBDT(amount)} / ${UNIT_LABELS[unit]}`;
}

/** Days between two dates, ignoring time of day. */
export function daysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86_400_000);
}

/** Fresh Farm badge text: "Harvested today", "Harvested yesterday", "Harvested 3 days ago". */
export function harvestLabel(harvestDate: Date | string, now: Date = new Date()): string {
  const days = daysBetween(new Date(harvestDate), now);
  if (days <= 0) return "Harvested today";
  if (days === 1) return "Harvested yesterday";
  return `Harvested ${days} days ago`;
}
