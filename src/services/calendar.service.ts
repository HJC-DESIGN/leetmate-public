import "server-only";
import { db } from "@/lib/db";
import { formatBusinessDate, parseBusinessDate } from "@/lib/date";
import { AppError } from "@/lib/errors";
import { monthBounds } from "@/lib/calendar";
import { requireGroupMembership } from "@/lib/permissions";

export async function getCalendarData(userId: string, monthKey: string, selectedDateKey: string) {
  await requireGroupMembership(userId);
  const { start, end } = monthBounds(monthKey);
  const records = await db.problemRecord.findMany({
    where: { userId, solvedDate: { gte: start, lt: end } },
    orderBy: [{ solvedDate: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      solvedDate: true,
      problemNumber: true,
      problemTitle: true,
      difficulty: true,
      note: true,
    },
  });
  const counts = new Map<string, number>();
  for (const record of records) {
    const date = formatBusinessDate(record.solvedDate);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }

  const selectedDate = parseBusinessDate(selectedDateKey);
  if (!selectedDate || !selectedDateKey.startsWith(monthKey)) {
    throw new AppError("CONFLICT", "选择的日期无效");
  }
  return {
    counts,
    selectedProblems: records.filter((record) => formatBusinessDate(record.solvedDate) === selectedDateKey),
  };
}
