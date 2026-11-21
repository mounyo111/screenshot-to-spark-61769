/** Sample data dates are relative to "today" so the demo always looks current. */
const DAY = 86_400_000;

function todayUtc(): number {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

/** ISO date (YYYY-MM-DD) n days from today (UTC). */
export function daysFromNow(n: number): string {
  return new Date(todayUtc() + n * DAY).toISOString().slice(0, 10);
}

/** ISO datetime n days from today at the given UTC hour/minute. */
export function daysFromNowAt(n: number, hour: number, minute = 0): string {
  return new Date(todayUtc() + n * DAY + hour * 3_600_000 + minute * 60_000).toISOString();
}

export function todayIso(): string {
  return daysFromNow(0);
}

/** Whole days between today and an ISO date (negative = past). */
export function daysUntil(iso: string): number {
  const target = Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  return Math.round((target - todayUtc()) / DAY);
}

export function compareIso(a: string, b: string): number {
  return Date.parse(a) - Date.parse(b);
}
