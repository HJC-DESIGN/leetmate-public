import { formatBusinessDate } from "@/lib/date";

export function parseMonthKey(value: string | undefined, fallback: string) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return fallback;
  const [year, month] = value.split("-").map(Number);
  return year >= 2000 && year <= 2100 && month >= 1 && month <= 12 ? value : fallback;
}

export function monthBounds(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
}

export function shiftMonth(monthKey: string, amount: number) {
  const { start } = monthBounds(monthKey);
  start.setUTCMonth(start.getUTCMonth() + amount);
  return formatBusinessDate(start).slice(0, 7);
}

export type CalendarDay = { date: string; day: number; count: number } | null;

export function buildMonthGrid(monthKey: string, counts: ReadonlyMap<string, number>): CalendarDay[] {
  const { start, end } = monthBounds(monthKey);
  const leading = (start.getUTCDay() + 6) % 7;
  const daysInMonth = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  const cells: CalendarDay[] = Array.from({ length: leading }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), day));
    const dateKey = formatBusinessDate(date);
    cells.push({ date: dateKey, day, count: counts.get(dateKey) ?? 0 });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
