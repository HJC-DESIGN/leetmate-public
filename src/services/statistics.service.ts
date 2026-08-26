import "server-only";
import { db } from "@/lib/db";
import {
  addBusinessDays,
  formatBusinessDate,
  getBusinessDate,
  startOfBusinessMonth,
  startOfBusinessWeek,
} from "@/lib/date";
import { calculateStreakSummary } from "@/lib/streak-rules";
import { getUserGroup } from "@/services/group.service";
import { getUserPoints } from "@/services/points.service";

const weekdayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

export async function getDailyStatistics(userId: string) {
  const membership = await getUserGroup(userId);
  if (!membership) return null;
  const today = getBusinessDate(membership.group.timezone);
  return db.problemRecord.count({ where: { userId, solvedDate: today } });
}

export async function getWeeklyStatistics(userId: string) {
  const membership = await getUserGroup(userId);
  if (!membership) return null;
  const start = startOfBusinessWeek(getBusinessDate(membership.group.timezone));
  const end = addBusinessDays(start, 7);
  return db.problemRecord.count({ where: { userId, solvedDate: { gte: start, lt: end } } });
}

export async function getMonthlyStatistics(userId: string) {
  const membership = await getUserGroup(userId);
  if (!membership) return null;
  const today = getBusinessDate(membership.group.timezone);
  const start = startOfBusinessMonth(today);
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  return db.problemRecord.count({ where: { userId, solvedDate: { gte: start, lt: end } } });
}

export async function getDifficultyStatistics(userId: string) {
  return db.problemRecord.groupBy({ by: ["difficulty"], where: { userId }, _count: { _all: true } });
}

export async function getStatisticsData(userId: string) {
  const membership = await getUserGroup(userId);
  if (!membership) return null;
  const { group } = membership;
  const today = getBusinessDate(group.timezone);
  const weekStart = startOfBusinessWeek(today);
  const weekEnd = addBusinessDays(weekStart, 7);
  const monthStart = startOfBusinessMonth(today);
  const monthEnd = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 1));
  const thirtyDayStart = addBusinessDays(today, -29);
  const memberIds = group.members.map(({ user }) => user.id);

  const [totalSolved, weekSolved, monthSolved, difficultyRows, currentPoints, earned, activeDates, groupTrendRecords] = await Promise.all([
    db.problemRecord.count({ where: { userId } }),
    db.problemRecord.count({ where: { userId, solvedDate: { gte: weekStart, lt: weekEnd } } }),
    db.problemRecord.count({ where: { userId, solvedDate: { gte: monthStart, lt: monthEnd } } }),
    getDifficultyStatistics(userId),
    getUserPoints(userId),
    db.pointTransaction.aggregate({ where: { userId, amount: { gt: 0 } }, _sum: { amount: true } }),
    db.problemRecord.findMany({ where: { userId }, distinct: ["solvedDate"], select: { solvedDate: true } }),
    db.problemRecord.findMany({
      where: { groupId: group.id, userId: { in: memberIds }, solvedDate: { gte: thirtyDayStart, lte: today } },
      select: { userId: true, solvedDate: true },
    }),
  ]);

  const streak = calculateStreakSummary(
    activeDates.map(({ solvedDate }) => formatBusinessDate(solvedDate)),
    formatBusinessDate(today),
  );
  const chartMembers = group.members.map(({ user }, index) => ({ id: user.id, key: `member${index}`, name: user.username }));
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = addBusinessDays(weekStart, index);
    const dateKey = formatBusinessDate(date);
    return {
      label: weekdayNames[index],
      date: dateKey,
      ...Object.fromEntries(chartMembers.map((member) => [member.key, groupTrendRecords.filter((record) => record.userId === member.id && formatBusinessDate(record.solvedDate) === dateKey).length])),
    };
  });
  const monthly = Array.from({ length: 30 }, (_, index) => {
    const date = addBusinessDays(thirtyDayStart, index);
    const dateKey = formatBusinessDate(date);
    return {
      label: dateKey.slice(5),
      date: dateKey,
      ...Object.fromEntries(chartMembers.map((member) => [member.key, groupTrendRecords.filter((record) => record.userId === member.id && formatBusinessDate(record.solvedDate) === dateKey).length])),
    };
  });
  const difficulty = { EASY: 0, MEDIUM: 0, HARD: 0 };
  for (const row of difficultyRows) difficulty[row.difficulty] = row._count._all;

  return {
    totalSolved,
    weekSolved,
    monthSolved,
    currentPoints,
    totalEarned: earned._sum.amount ?? 0,
    streak,
    difficulty,
    chartMembers,
    weekly,
    monthly,
  };
}
