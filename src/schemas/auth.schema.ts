import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("请输入有效的邮箱地址"));

export const loginSchema = z.object({
  email,
  password: z.string().min(8, "密码至少需要 8 个字符").max(72, "密码最多 72 个字符"),
});

export const registerSchema = loginSchema.extend({
  username: z
    .string()
    .trim()
    .min(2, "昵称至少需要 2 个字符")
    .max(40, "昵称最多 40 个字符"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
