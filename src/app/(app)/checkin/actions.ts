"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { deleteProblemSchema, editProblemSchema, problemInputSchema } from "@/schemas/problem.schema";
import { addProblem, deleteProblem, editProblem } from "@/services/problem.service";

export type ProblemActionState = { success?: boolean; message?: string; errors?: Record<string, string[]> };

function input(formData: FormData) {
  return {
    problemNumber: formData.get("problemNumber"),
    problemTitle: formData.get("problemTitle"),
    problemSlug: formData.get("problemSlug"),
    problemUrl: formData.get("problemUrl"),
    difficulty: formData.get("difficulty"),
    solvedDate: formData.get("solvedDate"),
    note: formData.get("note"),
  };
}

function message(error: unknown, fallback: string) {
  return error instanceof AppError ? error.message : fallback;
}

function refreshProblemViews() {
  for (const path of ["/dashboard", "/checkin", "/history", "/calendar", "/statistics"]) {
    revalidatePath(path);
  }
}

export async function addProblemAction(
  _state: ProblemActionState,
  formData: FormData,
): Promise<ProblemActionState> {
  const user = await requireUser();
  const parsed = problemInputSchema.safeParse(input(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  try {
    await addProblem(user.id, parsed.data);
    refreshProblemViews();
    return { success: true, message: `✓ 打卡成功 · #${parsed.data.problemNumber} ${parsed.data.problemTitle} · +1 Point` };
  } catch (error: unknown) {
    return { message: message(error, "打卡失败，请稍后重试") };
  }
}

export async function editProblemAction(
  _state: ProblemActionState,
  formData: FormData,
): Promise<ProblemActionState> {
  const user = await requireUser();
  const parsed = editProblemSchema.safeParse({ ...input(formData), recordId: formData.get("recordId") });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  const { recordId, ...data } = parsed.data;
  try {
    await editProblem(user.id, recordId, data);
    refreshProblemViews();
    return { success: true, message: "打卡记录已更新" };
  } catch (error: unknown) {
    return { message: message(error, "更新失败，请稍后重试") };
  }
}

export async function deleteProblemAction(formData: FormData) {
  const user = await requireUser();
  const parsed = deleteProblemSchema.safeParse({ recordId: formData.get("recordId") });
  if (!parsed.success) return;
  await deleteProblem(user.id, parsed.data.recordId);
  refreshProblemViews();
}
