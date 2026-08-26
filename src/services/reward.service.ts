import "server-only";
import {
  PointReferenceType,
  PointTransactionType,
  Prisma,
  RedemptionStatus,
} from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { assertSufficientPoints } from "@/lib/point-rules";
import {
  assertPartnerCanFulfill,
  assertPendingRedemption,
  redemptionPointAmount,
  refundPointAmount,
} from "@/lib/reward-rules";
import type { RewardInput } from "@/schemas/reward.schema";
import { getUserPoints } from "@/services/points.service";

async function membership(tx: Prisma.TransactionClient, userId: string) {
  const value = await tx.groupMember.findUnique({ where: { userId }, select: { groupId: true } });
  if (!value) throw new AppError("FORBIDDEN", "请先创建或加入双人小组");
  return value;
}

export async function getRewardStore(userId: string) {
  const member = await db.groupMember.findUnique({
    where: { userId },
    select: { groupId: true, group: { select: { name: true } } },
  });
  if (!member) return null;
  const [rewards, points] = await Promise.all([
    db.reward.findMany({
      where: { groupId: member.groupId, isActive: true },
      orderBy: [{ cost: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, description: true, cost: true, createdById: true },
    }),
    getUserPoints(userId),
  ]);
  return { groupId: member.groupId, groupName: member.group.name, rewards, points };
}

export async function createReward(userId: string, input: RewardInput) {
  const member = await db.groupMember.findUnique({ where: { userId }, select: { groupId: true } });
  if (!member) throw new AppError("FORBIDDEN", "请先加入小组");
  return db.reward.create({ data: { ...input, groupId: member.groupId, createdById: userId } });
}

export async function editReward(userId: string, rewardId: string, input: RewardInput) {
  const member = await db.groupMember.findUnique({ where: { userId }, select: { groupId: true } });
  if (!member) throw new AppError("FORBIDDEN", "请先加入小组");
  const reward = await db.reward.findFirst({ where: { id: rewardId, groupId: member.groupId, isActive: true } });
  if (!reward) throw new AppError("NOT_FOUND", "没有找到这个奖励");
  return db.reward.update({ where: { id: reward.id }, data: input });
}

export async function deactivateReward(userId: string, rewardId: string) {
  const member = await db.groupMember.findUnique({ where: { userId }, select: { groupId: true } });
  if (!member) throw new AppError("FORBIDDEN", "请先加入小组");
  const result = await db.reward.updateMany({ where: { id: rewardId, groupId: member.groupId }, data: { isActive: false } });
  if (!result.count) throw new AppError("NOT_FOUND", "没有找到这个奖励");
}

export async function redeemReward(userId: string, rewardId: string) {
  return db.$transaction(
    async (tx) => {
      const member = await membership(tx, userId);
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId}::uuid FOR UPDATE`;
      const reward = await tx.reward.findFirst({ where: { id: rewardId, groupId: member.groupId, isActive: true } });
      if (!reward) throw new AppError("NOT_FOUND", "这个奖励已下架或不存在");

      const balance = await getUserPoints(userId, tx);
      assertSufficientPoints(balance, reward.cost);

      const redemption = await tx.rewardRedemption.create({
        data: {
          rewardId: reward.id,
          groupId: member.groupId,
          redeemedById: userId,
          cost: reward.cost,
        },
      });
      await tx.pointTransaction.create({
        data: {
          userId,
          groupId: member.groupId,
          type: PointTransactionType.REDEEM_REWARD,
          amount: redemptionPointAmount(reward.cost),
          referenceType: PointReferenceType.REWARD_REDEMPTION,
          referenceId: redemption.id,
          description: `兑换“${reward.name}”`,
        },
      });
      return redemption;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

export async function fulfillRedemption(userId: string, redemptionId: string) {
  return db.$transaction(async (tx) => {
    const member = await membership(tx, userId);
    const redemption = await tx.rewardRedemption.findFirst({
      where: { id: redemptionId, groupId: member.groupId },
    });
    if (!redemption) throw new AppError("NOT_FOUND", "没有找到这条兑换记录");
    assertPendingRedemption(redemption.status);
    assertPartnerCanFulfill(redemption.redeemedById, userId);
    return tx.rewardRedemption.update({
      where: { id: redemption.id },
      data: { status: RedemptionStatus.FULFILLED, fulfilledAt: new Date(), fulfilledById: userId },
    });
  });
}

export async function cancelRedemption(userId: string, redemptionId: string) {
  return db.$transaction(
    async (tx) => {
      const member = await membership(tx, userId);
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId}::uuid FOR UPDATE`;
      const redemption = await tx.rewardRedemption.findFirst({
        where: { id: redemptionId, groupId: member.groupId, redeemedById: userId },
        include: { reward: { select: { name: true } } },
      });
      if (!redemption) throw new AppError("FORBIDDEN", "只有兑换人可以取消这条记录");
      assertPendingRedemption(redemption.status);

      await tx.pointTransaction.create({
        data: {
          userId,
          groupId: member.groupId,
          type: PointTransactionType.REFUND_REWARD,
          amount: refundPointAmount(redemption.cost),
          referenceType: PointReferenceType.REWARD_REDEMPTION,
          referenceId: redemption.id,
          description: `取消兑换“${redemption.reward.name}”并退回积分`,
        },
      });
      return tx.rewardRedemption.update({
        where: { id: redemption.id },
        data: { status: RedemptionStatus.CANCELLED, cancelledAt: new Date() },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

export async function getRewardHistory(userId: string) {
  const member = await db.groupMember.findUnique({ where: { userId }, select: { groupId: true } });
  if (!member) return [];
  return db.rewardRedemption.findMany({
    where: { groupId: member.groupId },
    orderBy: { redeemedAt: "desc" },
    select: {
      id: true,
      cost: true,
      status: true,
      redeemedAt: true,
      fulfilledAt: true,
      cancelledAt: true,
      redeemedById: true,
      fulfilledById: true,
      reward: { select: { name: true } },
      redeemedBy: { select: { username: true } },
      fulfilledBy: { select: { username: true } },
    },
  });
}
