import { formatBusinessDate, parseBusinessDate } from "@/lib/date";

function shiftDate(dateKey: string, days: number) {
  const date = parseBusinessDate(dateKey);
  if (!date) throw new RangeError(`Invalid business date: ${dateKey}`);
  date.setUTCDate(date.getUTCDate() + days);
  return formatBusinessDate(date);
}

export type StreakSummary = {
  current: number;
  longest: number;
  totalDays: number;
};

export function calculateStreakSummary(dateKeys: Iterable<string>, today: string): StreakSummary {
  const solved = new Set(dateKeys);
  let cursor = solved.has(today) ? today : shiftDate(today, -1);
  let current = 0;
  while (solved.has(cursor)) {
    current += 1;
    cursor = shiftDate(cursor, -1);
  }

  const sorted = [...solved].sort();
  let longest = 0;
  let run = 0;
  let previous: string | undefined;
  for (const date of sorted) {
    run = previous && shiftDate(previous, 1) === date ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = date;
  }

  return { current, longest, totalDays: solved.size };
}

export function calculateGroupStreak(memberDateKeys: ReadonlyArray<Iterable<string>>, today: string) {
  if (memberDateKeys.length !== 2) return calculateStreakSummary([], today);
  const [first, second] = memberDateKeys.map((dates) => new Set(dates));
  const shared = [...first].filter((date) => second.has(date));
  return calculateStreakSummary(shared, today);
}
