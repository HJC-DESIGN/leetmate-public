import { z } from "zod";

export const rewardInputSchema = z.object({
  name: z.string().trim().min(1, "请输入奖励名称").max(80, "奖励名称最多 80 个字符"),
  description: z.string().trim().max(500, "描述最多 500 个字符").transform((value) => value || null),
  cost: z.coerce.number().int("积分必须是整数").positive("积分必须大于 0").max(1_000_000),
});

export const editRewardSchema = rewardInputSchema.extend({ rewardId: z.uuid("奖励无效") });
export const rewardIdSchema = z.object({ rewardId: z.uuid("奖励无效") });
export const redemptionIdSchema = z.object({ redemptionId: z.uuid("兑换记录无效") });
export type RewardInput = z.infer<typeof rewardInputSchema>;
