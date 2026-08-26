"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { editRewardSchema, redemptionIdSchema, rewardIdSchema, rewardInputSchema } from "@/schemas/reward.schema";
import { cancelRedemption, createReward, deactivateReward, editReward, fulfillRedemption, redeemReward } from "@/services/reward.service";

export type RewardActionState = { success?: boolean; message?: string; errors?: Record<string, string[]> };

function input(formData: FormData) {
  return { name: formData.get("name"), description: formData.get("description"), cost: formData.get("cost") };
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof AppError ? error.message : fallback;
}

function refreshRewards() {
  for (const path of ["/rewards", "/rewards/history", "/dashboard", "/statistics"]) revalidatePath(path);
}

export async function createRewardAction(_state: RewardActionState, formData: FormData): Promise<RewardActionState> {
  const user = await requireUser();
  const parsed = rewardInputSchema.safeParse(input(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  try { await createReward(user.id, parsed.data); refreshRewards(); return { success: true, message: "奖励已创建" }; }
  catch (error: unknown) { return { message: errorMessage(error, "创建奖励失败") }; }
}

export async function editRewardAction(_state: RewardActionState, formData: FormData): Promise<RewardActionState> {
  const user = await requireUser();
  const parsed = editRewardSchema.safeParse({ ...input(formData), rewardId: formData.get("rewardId") });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  const { rewardId, ...data } = parsed.data;
  try { await editReward(user.id, rewardId, data); refreshRewards(); return { success: true, message: "奖励已更新" }; }
  catch (error: unknown) { return { message: errorMessage(error, "更新奖励失败") }; }
}

export async function deactivateRewardAction(formData: FormData) {
  const user = await requireUser();
  const parsed = rewardIdSchema.safeParse({ rewardId: formData.get("rewardId") });
  if (!parsed.success) return;
  await deactivateReward(user.id, parsed.data.rewardId);
  refreshRewards();
}

export async function redeemRewardAction(_state: RewardActionState, formData: FormData): Promise<RewardActionState> {
  const user = await requireUser();
  const parsed = rewardIdSchema.safeParse({ rewardId: formData.get("rewardId") });
  if (!parsed.success) return { message: "奖励无效" };
  try { await redeemReward(user.id, parsed.data.rewardId); refreshRewards(); return { success: true, message: "兑换成功，等待搭档兑现" }; }
  catch (error: unknown) { return { message: errorMessage(error, "兑换失败") }; }
}

export async function fulfillRedemptionAction(_state: RewardActionState, formData: FormData): Promise<RewardActionState> {
  const user = await requireUser();
  const parsed = redemptionIdSchema.safeParse({ redemptionId: formData.get("redemptionId") });
  if (!parsed.success) return { message: "兑换记录无效" };
  try { await fulfillRedemption(user.id, parsed.data.redemptionId); refreshRewards(); return { success: true, message: "已确认兑现" }; }
  catch (error: unknown) { return { message: errorMessage(error, "操作失败") }; }
}

export async function cancelRedemptionAction(_state: RewardActionState, formData: FormData): Promise<RewardActionState> {
  const user = await requireUser();
  const parsed = redemptionIdSchema.safeParse({ redemptionId: formData.get("redemptionId") });
  if (!parsed.success) return { message: "兑换记录无效" };
  try { await cancelRedemption(user.id, parsed.data.redemptionId); refreshRewards(); return { success: true, message: "已取消并退回积分" }; }
  catch (error: unknown) { return { message: errorMessage(error, "取消失败") }; }
}
