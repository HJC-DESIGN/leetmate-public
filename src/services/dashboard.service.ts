import "server-only";
import { db } from "@/lib/db";
import { formatBusinessDate, getBusinessDate } from "@/lib/date";
import { calculateGroupStreak, calculateStreakSummary } from "@/lib/streak-rules";
import { getUserGroup } from "@/services/group.service";

export async function getDashboardData(userId: string) {
  const membership = await getUserGroup(userId);
  if (!membership) return null;

  const { group } = membership;
  const today = getBusinessDate(group.timezone);
  const todayKey = formatBusinessDate(today);
  const memberIds = group.members.map(({ user }) => user.id);

  const [todayProblems, pointTotals, goals, activeDates] = await Promise.all([
    db.problemRecord.findMany({
      where: { groupId: group.id, solvedDate: today },
      orderBy: [{ userId: "asc" }, { createdAt: "asc" }],
      select: { id: true, userId: true, problemNumber: true, problemTitle: true, difficulty: true },
    }),
    db.pointTransaction.groupBy({
      by: ["userId"],
      where: { groupId: group.id, userId: { in: memberIds } },
      _sum: { amount: true },
    }),
    Promise.all(
      memberIds.map(async (memberId) => ({
        userId: memberId,
        goal:
          (
            await db.dailyGoal.findFirst({
              where: { userId: memberId, effectiveFrom: { lte: today } },
              orderBy: { effectiveFrom: "desc" },
              select: { targetCount: true },
            })
          )?.targetCount ?? 2,
      })),
    ),
    db.problemRecord.findMany({
      where: { groupId: group.id, userId: { in: memberIds } },
      distinct: ["userId", "solvedDate"],
      select: { userId: true, solvedDate: true },
    }),
  ]);

  const members = group.members
    .map(({ user }) => {
      const dates = activeDates
        .filter((record) => record.userId === user.id)
        .map((record) => formatBusinessDate(record.solvedDate));
      const problems = todayProblems.filter((record) => record.userId === user.id);
      return {
        ...user,
        todaySolved: problems.length,
        todayProblems: problems,
        todayGoal: goals.find((goal) => goal.userId === user.id)?.goal ?? 2,
        points: pointTotals.find((point) => point.userId === user.id)?._sum.amount ?? 0,
        streak: calculateStreakSummary(dates, todayKey),
      };
    })
    .sort((a) => (a.id === userId ? -1 : 1));

  const groupStreak = calculateGroupStreak(
    memberIds.map((id) =>
      activeDates
        .filter((record) => record.userId === id)
        .map((record) => formatBusinessDate(record.solvedDate)),
    ),
    todayKey,
  );

  return {
    group: { id: group.id, name: group.name, inviteCode: group.inviteCode, timezone: group.timezone },
    today: todayKey,
    members,
    groupStreak,
    totalSolvedToday: todayProblems.length,
    totalGoalToday: members.reduce((sum, member) => sum + member.todayGoal, 0),
  };
}
