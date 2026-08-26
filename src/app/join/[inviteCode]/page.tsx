import type { Metadata } from "next";
import { HeartHandshake, TicketX } from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";
import { JoinCard } from "@/components/group/join-card";
import { buttonVariants } from "@/components/ui/button";
import { getInvitePreview, getUserGroup } from "@/services/group.service";

export const metadata: Metadata = { title: "加入双人小组" };

export default async function InvitePage({ params }: { params: Promise<{ inviteCode: string }> }) {
  const { inviteCode: rawCode } = await params;
  const inviteCode = rawCode.toUpperCase();
  const group = await getInvitePreview(inviteCode);
  const session = await auth();
  const callbackUrl = `/join/${encodeURIComponent(inviteCode)}`;

  if (!group) {
    return (
      <main className="grid min-h-dvh place-items-center px-5"><div className="max-w-sm text-center"><TicketX className="mx-auto mb-5 size-12 text-muted-foreground" /><h1 className="text-2xl font-semibold">没有找到这个邀请码</h1><p className="mt-3 text-muted-foreground">请确认链接是否完整，或让朋友重新分享。</p><Link className={buttonVariants({ variant: "outline" }) + " mt-6"} href="/">返回首页</Link></div></main>
    );
  }

  const membership = session?.user?.id ? await getUserGroup(session.user.id) : null;
  const isFull = group._count.members >= 2;

  return (
    <main className="grid min-h-dvh place-items-center bg-muted/30 px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border bg-card p-7 shadow-xl shadow-primary/5">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><HeartHandshake /></div>
        <p className="text-center text-sm font-medium text-primary">LeetMate 双人邀请</p>
        <h1 className="mt-2 text-center text-2xl font-semibold">加入「{group.name}」</h1>
        <p className="mt-3 text-center text-sm text-muted-foreground">邀请码 {group.inviteCode} · {group.timezone}</p>
        <div className="my-6 rounded-2xl bg-muted p-4 text-center text-sm">当前 {group._count.members} / 2 人</div>
        {membership ? (
          <Link className={buttonVariants() + " h-11 w-full"} href="/dashboard">你已经有小组了，返回主页</Link>
        ) : isFull ? (
          <p className="rounded-xl bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">这个小组已经有两位成员了</p>
        ) : session?.user?.id ? (
          <JoinCard inviteCode={group.inviteCode} />
        ) : (
          <div className="grid gap-3"><Link className={buttonVariants() + " h-11"} href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}>注册并加入</Link><Link className={buttonVariants({ variant: "outline" }) + " h-11"} href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}>已有账号，去登录</Link></div>
        )}
      </section>
    </main>
  );
}
