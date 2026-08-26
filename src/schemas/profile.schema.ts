import { z } from "zod";

export const profileSchema = z.object({
  username: z.string().trim().min(2, "昵称至少需要 2 个字符").max(40, "昵称最多 40 个字符"),
  avatar: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => !value || z.url().safeParse(value).success, "请输入有效的头像链接")
    .transform((value) => value || null),
});
