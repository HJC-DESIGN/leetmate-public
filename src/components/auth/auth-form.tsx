"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { AuthActionState } from "@/app/(auth)/actions";
import { loginAction, registerAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthActionState = {};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="text-sm text-destructive">{messages[0]}</p>;
}

export function AuthForm({ mode, callbackUrl }: { mode: "login" | "register"; callbackUrl?: string }) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const isLogin = mode === "login";

  return (
    <form action={formAction} className="space-y-5">
      {callbackUrl && <input name="callbackUrl" type="hidden" value={callbackUrl} />}
      {!isLogin && (
        <div className="space-y-2">
          <Label htmlFor="username">昵称</Label>
          <Input autoComplete="nickname" id="username" name="username" placeholder="你希望队友看到的名字" required />
          <FieldError messages={state.errors?.username} />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">邮箱</Label>
        <Input autoComplete="email" id="email" name="email" placeholder="you@example.com" required type="email" />
        <FieldError messages={state.errors?.email} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">密码</Label>
        <Input
          autoComplete={isLogin ? "current-password" : "new-password"}
          id="password"
          minLength={8}
          name="password"
          placeholder="至少 8 个字符"
          required
          type="password"
        />
        <FieldError messages={state.errors?.password} />
      </div>
      {state.message && (
        <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}
      <Button className="h-11 w-full" disabled={pending} type="submit">
        {pending ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
        {isLogin ? "登录" : "创建账号"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {isLogin ? "还没有账号？" : "已经有账号？"}{" "}
        <Link
          className="font-medium text-primary hover:underline"
          href={`${isLogin ? "/register" : "/login"}${callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
        >
          {isLogin ? "立即注册" : "返回登录"}
        </Link>
      </p>
    </form>
  );
}
