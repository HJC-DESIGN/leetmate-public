import "server-only";
import { Prisma, type Difficulty } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { formatBusinessDate, getBusinessDate, parseBusinessDate } from "@/lib/date";
import { AppError } from "@/lib/errors";
import type { ProblemInput } from "@/schemas/problem.schema";
import { addProblemPoint, reverseProblemPoint } from "@/services/points.service";

function dateFromInput(value: string) {
  const date = parseBusinessDate(value);
  if (!date) throw new AppError("CONFLICT", "完成日期无效");
  return date;
}

function normalizeProblem(input: ProblemInput) {
  return {
    problemNumber: input.problemNumber,
    problemTitle: input.problemTitle,
    problemSlug: input.problemSlug,
    problemUrl: input.problemUrl,
    difficulty: input.difficulty as Difficulty,
    solvedDate: dateFromInput(input.solvedDate),
    note: input.note,
  };
}

async function membershipInTransaction(tx: Prisma.TransactionClient, userId: string) {
  const membership = await tx.groupMember.findUnique({
    where: { userId },
    select: { groupId: true, group: { select: { timezone: true } } },
  });
  if (!membership) throw new AppError("FORBIDDEN", "请先创建或加入双人小组");
  return membership;
}

export async function addProblem(userId: string, input: ProblemInput) {
  try {
    return await db.$transaction(
      async (tx) => {
        const membership = await membershipInTransaction(tx, userId);
        const data = normalizeProblem(input);
        if (data.solvedDate > getBusinessDate(membership.group.timezone)) {
          throw new AppError("CONFLICT", "完成日期不能晚于小组今天");
        }

        const record = await tx.problemRecord.create({
          data: { ...data, userId, groupId: membership.groupId },
        });
        await addProblemPoint(tx, record);
        return record;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error: unknown) {
    if (error instanceof AppError) throw error;
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("DUPLICATE_RECORD", "今天已经记录过这道题了");
    }
    throw error;
  }
}

export async function editProblem(userId: string, recordId: string, input: ProblemInput) {
  try {
    return await db.$transaction(async (tx) => {
      const record = await tx.problemRecord.findFirst({ where: { id: recordId, userId } });
      if (!record) throw new AppError("NOT_FOUND", "没有找到这条打卡记录");
      const membership = await membershipInTransaction(tx, userId);
      if (membership.groupId !== record.groupId) throw new AppError("FORBIDDEN", "你无权修改这条记录");

      const data = normalizeProblem(input);
      if (data.solvedDate > getBusinessDate(membership.group.timezone)) {
        throw new AppError("CONFLICT", "完成日期不能晚于小组今天");
      }
      return tx.problemRecord.update({ where: { id: record.id }, data });
    });
  } catch (error: unknown) {
    if (error instanceof AppError) throw error;
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("DUPLICATE_RECORD", "这一天已经记录过这道题了");
    }
    throw error;
  }
}

export async function deleteProblem(userId: string, recordId: string) {
  return db.$transaction(
    async (tx) => {
      const record = await tx.problemRecord.findFirst({ where: { id: recordId, userId } });
      if (!record) throw new AppError("NOT_FOUND", "没有找到这条打卡记录");
      await membershipInTransaction(tx, userId);
      await reverseProblemPoint(tx, record);
      await tx.problemRecord.delete({ where: { id: record.id } });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}

export async function getProblemHistory(
  userId: string,
  options: { difficulty?: Difficulty; sort: "date" | "number" | "difficulty" },
) {
  const orderBy: Prisma.ProblemRecordOrderByWithRelationInput[] =
    options.sort === "number"
      ? [{ problemNumber: "asc" }, { solvedDate: "desc" }]
      : options.sort === "difficulty"
        ? [{ difficulty: "asc" }, { solvedDate: "desc" }]
        : [{ solvedDate: "desc" }, { createdAt: "desc" }];

  return db.problemRecord.findMany({
    where: { userId, difficulty: options.difficulty },
    orderBy,
    select: {
      id: true,
      problemNumber: true,
      problemTitle: true,
      problemSlug: true,
      problemUrl: true,
      difficulty: true,
      solvedDate: true,
      note: true,
      createdAt: true,
    },
  });
}

export async function getTodayProblemCount(userId: string, timezone: string) {
  const today = getBusinessDate(timezone);
  return db.problemRecord.count({ where: { userId, solvedDate: today } });
}

export function solvedDateLabel(date: Date) {
  return formatBusinessDate(date);
}
