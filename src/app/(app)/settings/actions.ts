"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { profileSchema } from "@/schemas/profile.schema";
import { updateDailyGoal } from "@/services/goal.service";
import { updateProfile } from "@/services/user.service";

export type SettingsActionState = { success?: boolean; message?: string; errors?: Record<string, string[]> };

const goalSchema = z.object({ targetCount: z.coerce.number().int().min(1).max(99) });

export async function updateGoalAction(
  _state: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const user = await requireUser();
  const parsed = goalSchema.safeParse({ targetCount: formData.get("targetCount") });
  if (!parsed.success) return { errors: { targetCount: ["请输入 1 到 99 之间的整数"] } };
  try {
    await updateDailyGoal(user.id, parsed.data.targetCount);
    revalidatePath("/dashboard");
    revalidatePath("/settings");
    return { success: true, message: "每日目标已更新，从今天起生效" };
  } catch (error: unknown) {
    return { message: error instanceof AppError ? error.message : "更新目标失败" };
  }
}

export async function updateProfileAction(
  _state: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({ username: formData.get("username"), avatar: formData.get("avatar") });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  try {
    await updateProfile(user.id, parsed.data);
    revalidatePath("/dashboard");
    revalidatePath("/group");
    revalidatePath("/settings");
    return { success: true, message: "个人资料已更新" };
  } catch {
    return { message: "更新个人资料失败" };
  }
}
