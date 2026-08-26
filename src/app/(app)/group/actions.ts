"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { createGroupSchema, joinGroupSchema } from "@/schemas/group.schema";
import { createGroup, joinGroup } from "@/services/group.service";

export type GroupActionState = { message?: string; errors?: Record<string, string[]> };

export async function createGroupAction(
  _state: GroupActionState,
  formData: FormData,
): Promise<GroupActionState> {
  const user = await requireUser();
  const parsed = createGroupSchema.safeParse({
    name: formData.get("name"),
    timezone: formData.get("timezone"),
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  try {
    await createGroup({ userId: user.id, ...parsed.data });
  } catch (error: unknown) {
    return { message: error instanceof AppError ? error.message : "创建小组失败，请稍后重试" };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function joinGroupAction(
  _state: GroupActionState,
  formData: FormData,
): Promise<GroupActionState> {
  const user = await requireUser();
  const parsed = joinGroupSchema.safeParse({ inviteCode: formData.get("inviteCode") });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  try {
    await joinGroup({ userId: user.id, inviteCode: parsed.data.inviteCode });
  } catch (error: unknown) {
    return { message: error instanceof AppError ? error.message : "加入小组失败，请稍后重试" };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
