import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { ProblemForm } from "@/components/checkin/problem-form";
import { buttonVariants } from "@/components/ui/button";
import { formatBusinessDate, getBusinessDate } from "@/lib/date";
import { requireUser } from "@/lib/session";
import { getUserGroup } from "@/services/group.service";

export const metadata: Metadata = { title: "完成一道题" };

export default async function CheckinPage() {
  const user = await requireUser();
  const membership = await getUserGroup(user.id);

  if (!membership) {
    return <main className="mx-auto max-w-xl px-5 py-16 text-center"><h1 className="text-2xl font-semibold">先找到你的刷题搭档</h1><p className="mt-3 text-muted-foreground">加入小组后才能开始共同打卡。</p><Link className={buttonVariants() + " mt-6"} href="/group">创建或加入小组</Link></main>;
  }

  const today = formatBusinessDate(getBusinessDate(membership.group.timezone));
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 sm:px-8">
      <Link className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground" href="/dashboard"><ArrowLeft className="size-4" /> 返回主页</Link>
      <div className="rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
        <CheckCircle2 className="mb-5 size-10 text-emerald-500" />
        <p className="text-sm font-medium text-primary">10 秒完成打卡</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">完成一道题</h1>
        <p className="mb-7 mt-3 text-muted-foreground">手动记录 LeetCode 题目，服务器固定增加 1 积分。</p>
        <ProblemForm defaultDate={today} />
      </div>
    </main>
  );
}
