/** Local-day helpers. A "day" is the device's local calendar day, YYYY-MM-DD (03 §6). */

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function localDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${String(y)}-${m}-${d}`;
}

function parseDayKey(key: string): { y: number; m: number; d: number } {
  const match = DAY.exec(key);
  if (!match) throw new Error(`Invalid day key: ${key}`);
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

/** Adds whole calendar days; DST-safe because it works on local calendar fields. */
export function addDays(key: string, days: number): string {
  const { y, m, d } = parseDayKey(key);
  return localDayKey(new Date(y, m - 1, d + days, 12));
}

/** Whole calendar days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  const a = parseDayKey(from);
  const b = parseDayKey(to);
  const ms = Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d);
  return Math.round(ms / 86_400_000);
}

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export function isoWeekday(key: string): 1 | 2 | 3 | 4 | 5 | 6 | 7 {
  const { y, m, d } = parseDayKey(key);
  const js = new Date(y, m - 1, d, 12).getDay(); // 0 = Sunday
  return (js === 0 ? 7 : js) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
}
