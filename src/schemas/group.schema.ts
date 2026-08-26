import { z } from "zod";
import { isValidTimezone } from "@/lib/date";

export const createGroupSchema = z.object({
  name: z.string().trim().min(2, "小组名称至少 2 个字符").max(80, "小组名称最多 80 个字符"),
  timezone: z.string().trim().refine(isValidTimezone, "请选择有效时区"),
});

export const joinGroupSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{6,8}$/, "请输入 6 到 8 位邀请码"),
});
