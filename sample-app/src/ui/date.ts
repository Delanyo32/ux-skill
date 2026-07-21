// Relative due dates. Intl.RelativeTimeFormat is stdlib — no date library.
const DAY = 86_400_000;
const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

// Parsed field-by-field, not via Date(iso): `new Date("2026-07-20")` is UTC
// midnight, which reads as the 19th anywhere west of Greenwich.
function startOfDay(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
}

function todayStart(now: number): number {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Whole calendar days from today to `iso`. Negative = overdue. */
export function daysUntil(iso: string, now = Date.now()): number {
  // round, not floor: a DST day is 23 or 25 hours long.
  return Math.round((startOfDay(iso) - todayStart(now)) / DAY);
}

export function isOverdue(iso: string, now = Date.now()): boolean {
  return daysUntil(iso, now) < 0;
}

export function relativeDate(iso: string, now = Date.now()): string {
  const days = daysUntil(iso, now);
  // Past a month out, "in 47 days" reads worse than the date itself.
  return Math.abs(days) <= 30
    ? rtf.format(days, "day")
    : new Date(startOfDay(iso)).toLocaleDateString();
}
