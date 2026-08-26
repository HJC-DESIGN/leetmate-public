import { z } from "zod";
import { parseBusinessDate } from "@/lib/date";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `最多 ${max} 个字符`)
    .transform((value) => value || null);

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => !value || z.url().safeParse(value).success, "请输入有效链接")
  .transform((value) => value || null);

export const problemInputSchema = z.object({
  problemNumber: z.coerce.number().int("题号必须是整数").positive("题号必须大于 0").max(1_000_000),
  problemTitle: z.string().trim().min(1, "请输入题目名称").max(180, "题目名称最多 180 个字符"),
  problemSlug: optionalText(180),
  problemUrl: optionalUrl,
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"], "请选择难度"),
  solvedDate: z.string().refine((value) => parseBusinessDate(value) !== null, "请输入有效日期"),
  note: optionalText(1000),
});

export const editProblemSchema = problemInputSchema.extend({
  recordId: z.uuid("无效的打卡记录"),
});

export const deleteProblemSchema = z.object({ recordId: z.uuid("无效的打卡记录") });

export const problemHistoryQuerySchema = z.object({
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  sort: z.enum(["date", "number", "difficulty"]).default("date"),
});

export type ProblemInput = z.infer<typeof problemInputSchema>;
