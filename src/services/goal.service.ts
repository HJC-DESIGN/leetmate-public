import "server-only";
import { db } from "@/lib/db";
import { getBusinessDate } from "@/lib/date";
import { AppError } from "@/lib/errors";
import { requireGroupMembership } from "@/lib/permissions";

export async function getDailyGoal(userId: string, date: Date) {
  const goal = await db.dailyGoal.findFirst({
    where: { userId, effectiveFrom: { lte: date } },
    orderBy: { effectiveFrom: "desc" },
    select: { targetCount: true },
  });
  return goal?.targetCount ?? 2;
}

export async function updateDailyGoal(userId: string, targetCount: number) {
  if (!Number.isInteger(targetCount) || targetCount < 1 || targetCount > 99) {
    throw new AppError("CONFLICT", "每日目标需要在 1 到 99 题之间");
  }
  const membership = await requireGroupMembership(userId);
  const effectiveFrom = getBusinessDate(membership.group.timezone);
  return db.dailyGoal.upsert({
    where: { userId_effectiveFrom: { userId, effectiveFrom } },
    update: { targetCount },
    create: { userId, targetCount, effectiveFrom },
  });
}
