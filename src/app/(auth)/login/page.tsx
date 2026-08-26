import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { safeRedirectPath } from "@/lib/redirect";

export const metadata: Metadata = { title: "登录" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl: rawCallbackUrl } = await searchParams;
  const callbackUrl = safeRedirectPath(rawCallbackUrl);
  const session = await auth();
  if (session?.user?.id) redirect(callbackUrl);

  return (
    <div className="w-full max-w-sm">
      <p className="mb-2 text-sm font-medium text-primary">欢迎回来</p>
      <h1 className="text-3xl font-semibold tracking-tight">继续和搭档一起打卡</h1>
      <p className="mb-8 mt-3 text-muted-foreground">登录后查看今天的共同进度。</p>
      <AuthForm callbackUrl={callbackUrl} mode="login" />
    </div>
  );
}
