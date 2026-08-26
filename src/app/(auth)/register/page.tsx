import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { safeRedirectPath } from "@/lib/redirect";

export const metadata: Metadata = { title: "注册" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl: rawCallbackUrl } = await searchParams;
  const callbackUrl = safeRedirectPath(rawCallbackUrl);
  const session = await auth();
  if (session?.user?.id) redirect(callbackUrl);

  return (
    <div className="w-full max-w-sm">
      <p className="mb-2 text-sm font-medium text-primary">从今天开始</p>
      <h1 className="text-3xl font-semibold tracking-tight">创建你的 LeetMate 账号</h1>
      <p className="mb-8 mt-3 text-muted-foreground">注册后创建小组，或输入朋友发来的邀请码。</p>
      <AuthForm callbackUrl={callbackUrl} mode="register" />
    </div>
  );
}
