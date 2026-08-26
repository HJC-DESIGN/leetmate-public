"use client";

import { useActionState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { updateProfileAction, type SettingsActionState } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({ username, avatar }: { username: string; avatar: string | null }) {
  const [state, action, pending] = useActionState(updateProfileAction, {} as SettingsActionState);
  return <form action={action} className="space-y-4"><div className="space-y-2"><Label htmlFor="username">昵称</Label><Input defaultValue={username} id="username" name="username" required />{state.errors?.username?.[0] && <p className="text-xs text-destructive">{state.errors.username[0]}</p>}</div><div className="space-y-2"><Label htmlFor="avatar">头像链接（可选）</Label><Input defaultValue={avatar ?? ""} id="avatar" name="avatar" placeholder="https://example.com/avatar.png" type="url" />{state.errors?.avatar?.[0] && <p className="text-xs text-destructive">{state.errors.avatar[0]}</p>}<p className="text-xs text-muted-foreground">第一版使用 HTTPS 图片链接，不在本机保存头像文件。</p></div>{state.message && <p className={state.success ? "text-sm text-emerald-600" : "text-sm text-destructive"}>{state.message}</p>}<Button disabled={pending} type="submit">{pending ? <LoaderCircle className="animate-spin" /> : <Save />}保存资料</Button></form>;
}
