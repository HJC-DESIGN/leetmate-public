"use server";

import { AuthError } from "next-auth";
import { hash } from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { signIn } from "@/auth";
import { db } from "@/lib/db";
import { safeRedirectPath } from "@/lib/redirect";
import { loginSchema, registerSchema } from "@/schemas/auth.schema";

export type AuthActionState = {
  message?: string;
  errors?: Record<string, string[]>;
};

function fields(formData: FormData) {
  return {
    email: formData.get("email"),
    password: formData.get("password"),
    username: formData.get("username"),
    callbackUrl: formData.get("callbackUrl"),
  };
}

function authErrorMessage(error: unknown) {
  if (error instanceof AuthError && error.type === "CredentialsSignin") {
    return "邮箱或密码不正确";
  }
  return "登录暂时失败，请稍后重试";
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse(fields(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeRedirectPath(fields(formData).callbackUrl),
    });
  } catch (error: unknown) {
    if (error instanceof AuthError) return { message: authErrorMessage(error) };
    throw error;
  }

  return {};
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse(fields(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { email, username, password } = parsed.data;

  try {
    const passwordHash = await hash(password, 12);
    await db.user.create({
      data: { email, username, passwordHash },
      select: { id: true },
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { message: "这个邮箱已经注册过了" };
    }
    return { message: "注册暂时失败，请稍后重试" };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: safeRedirectPath(fields(formData).callbackUrl),
    });
  } catch (error: unknown) {
    if (error instanceof AuthError) return { message: authErrorMessage(error) };
    throw error;
  }

  return {};
}
