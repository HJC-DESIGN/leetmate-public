import type { Metadata } from "next";
import { Copy, HeartHandshake, UserRound } from "lucide-react";
import { GroupOnboarding } from "@/components/group/group-onboarding";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { requireUser } from "@/lib/session";
import { getUserGroup } from "@/services/group.service";

export const metadata: Metadata = { title: "双人小组" };

export default async function GroupPage() {
  const user = await requireUser();
  const membership = await getUserGroup(user.id);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <p className="text-sm font-medium text-primary">双人小组</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{membership ? membership.group.name : "找到你的刷题搭档"}</h1>
      <p className="mb-8 mt-3 text-muted-foreground">
        {membership ? "一个小组固定最多两人。" : "创建小组邀请朋友，或者输入朋友发来的邀请码。"}
      </p>
      {!membership ? (
        <GroupOnboarding username={user.username} />
      ) : (
        <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border bg-card p-6">
            <div className="mb-5 flex items-center gap-3"><HeartHandshake className="text-primary" /><h2 className="font-semibold">小组成员</h2></div>
            <div className="space-y-3">
              {membership.group.members.map((member) => (
                <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-4" key={member.user.id}>
                  <Avatar className="size-10"><AvatarImage alt={member.user.username} src={member.user.avatar ?? undefined} /><AvatarFallback><UserRound className="size-5" /></AvatarFallback></Avatar>
                  <div><p className="font-medium">{member.user.username}</p><p className="text-xs text-muted-foreground">{member.user.id === user.id ? "你" : "你的搭档"}</p></div>
                </div>
              ))}
              {membership.group.members.length < 2 && <div className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">等待搭档加入…</div>}
            </div>
          </section>
          <section className="rounded-3xl border bg-card p-6">
            <div className="mb-5 flex items-center gap-3"><Copy className="text-amber-500" /><h2 className="font-semibold">邀请搭档</h2></div>
            <p className="text-sm text-muted-foreground">将邀请码或链接发给朋友。小组满员后无法再加入。</p>
            <div className="my-5 rounded-2xl bg-muted p-5 text-center font-mono text-3xl font-semibold tracking-[0.25em]">{membership.group.inviteCode}</div>
            <p className="break-all rounded-xl border px-3 py-2 text-xs text-muted-foreground">/join/{membership.group.inviteCode}</p>
          </section>
        </div>
      )}
    </main>
  );
}
