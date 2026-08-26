import "server-only";
import {
  PointReferenceType,
  PointTransactionType,
  type Prisma,
} from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { SOLVE_PROBLEM_POINTS } from "@/lib/point-rules";

type TransactionClient = Prisma.TransactionClient;

export async function getUserPoints(userId: string, client: TransactionClient | typeof db = db) {
  const result = await client.pointTransaction.aggregate({
    where: { userId },
    _sum: { amount: true },
  });
  return result._sum.amount ?? 0;
}

export function addProblemPoint(
  tx: TransactionClient,
  record: { id: string; userId: string; groupId: string; problemNumber: number; problemTitle: string },
) {
  return tx.pointTransaction.create({
    data: {
      userId: record.userId,
      groupId: record.groupId,
      type: PointTransactionType.SOLVE_PROBLEM,
      amount: SOLVE_PROBLEM_POINTS,
      referenceType: PointReferenceType.PROBLEM_RECORD,
      referenceId: record.id,
      description: `完成 LeetCode #${record.problemNumber} ${record.problemTitle}`,
    },
  });
}

export function reverseProblemPoint(
  tx: TransactionClient,
  record: { id: string; userId: string; groupId: string; problemNumber: number; problemTitle: string },
) {
  return tx.pointTransaction.create({
    data: {
      userId: record.userId,
      groupId: record.groupId,
      type: PointTransactionType.DELETE_PROBLEM,
      amount: -SOLVE_PROBLEM_POINTS,
      referenceType: PointReferenceType.PROBLEM_RECORD,
      referenceId: record.id,
      description: `撤销 LeetCode #${record.problemNumber} ${record.problemTitle} 打卡`,
    },
  });
}

export function getPointHistory(userId: string, limit = 50) {
  return db.pointTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, type: true, amount: true, description: true, createdAt: true },
  });
}
