const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();

function formatter(timezone: string) {
  let value = dateFormatterCache.get(timezone);
  if (!value) {
    value = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    dateFormatterCache.set(timezone, value);
  }
  return value;
}

export function isValidTimezone(timezone: string) {
  try {
    formatter(timezone).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function getBusinessDate(timezone: string, instant = new Date()) {
  const parts = formatter(timezone).formatToParts(instant);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)));
}

export function formatBusinessDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function parseBusinessDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || formatBusinessDate(date) !== value ? null : date;
}

export function addBusinessDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + amount);
  return result;
}

export function startOfBusinessWeek(date: Date) {
  const mondayOffset = (date.getUTCDay() + 6) % 7;
  return addBusinessDays(date, -mondayOffset);
}

export function startOfBusinessMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}
