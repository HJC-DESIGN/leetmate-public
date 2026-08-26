import "server-only";
import { db } from "@/lib/db";
import { formatBusinessDate, getBusinessDate } from "@/lib/date";
import { calculateGroupStreak, calculateStreakSummary } from "@/lib/streak-rules";

export async function getCurrentStreak(userId: string, timezone: string) {
  return (await getUserStreak(userId, timezone)).current;
}

export async function getLongestStreak(userId: string, timezone: string) {
  return (await getUserStreak(userId, timezone)).longest;
}

export async function getUserStreak(userId: string, timezone: string) {
  const records = await db.problemRecord.findMany({
    where: { userId },
    distinct: ["solvedDate"],
    select: { solvedDate: true },
  });
  const today = formatBusinessDate(getBusinessDate(timezone));
  return calculateStreakSummary(records.map(({ solvedDate }) => formatBusinessDate(solvedDate)), today);
}

export async function getGroupStreak(groupId: string, memberIds: string[], timezone: string) {
  const records = await db.problemRecord.findMany({
    where: { groupId, userId: { in: memberIds } },
    distinct: ["userId", "solvedDate"],
    select: { userId: true, solvedDate: true },
  });
  const byMember = memberIds.map((id) =>
    records.filter(({ userId }) => userId === id).map(({ solvedDate }) => formatBusinessDate(solvedDate)),
  );
  return calculateGroupStreak(byMember, formatBusinessDate(getBusinessDate(timezone)));
}
