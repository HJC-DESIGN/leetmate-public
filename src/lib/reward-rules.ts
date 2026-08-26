import type { RedemptionStatus } from "@/generated/prisma/browser";
import { AppError } from "@/lib/errors";

export function redemptionPointAmount(cost: number) {
  return -Math.abs(cost);
}

export function refundPointAmount(cost: number) {
  return Math.abs(cost);
}

export function assertPendingRedemption(status: RedemptionStatus) {
  if (status !== "PENDING") throw new AppError("CONFLICT", "这条兑换记录已处理");
}

export function assertPartnerCanFulfill(redeemedById: string, fulfillerId: string) {
  if (redeemedById === fulfillerId) throw new AppError("FORBIDDEN", "奖励需要由搭档确认兑现");
}
