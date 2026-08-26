import type { Metadata } from "next";
import { CalendarDays, Check } from "lucide-react";
import Link from "next/link";
import { MonthCalendar } from "@/components/calendar/month-calendar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { parseMonthKey } from "@/lib/calendar";
import { formatBusinessDate, getBusinessDate, parseBusinessDate } from "@/lib/date";
import { requireUser } from "@/lib/session";
import { getCalendarData } from "@/services/calendar.service";
import { getUserGroup } from "@/services/group.service";

export const metadata: Metadata = { title: "打卡日历" };
const labels = { EASY: "Easy", MEDIUM: "Medium", HARD: "Hard" } as const;

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string; date?: string }> }) {
  const user = await requireUser();
  const membership = await getUserGroup(user.id);
  if (!membership) return <main className="mx-auto max-w-xl px-5 py-16 text-center"><CalendarDays className="mx-auto mb-4 text-primary" /><h1 className="text-2xl font-semibold">加入小组后查看打卡日历</h1><Link className={buttonVariants() + " mt-6"} href="/group">创建或加入小组</Link></main>;

  const params = await searchParams;
  const today = formatBusinessDate(getBusinessDate(membership.group.timezone));
  const monthKey = parseMonthKey(params.month, today.slice(0, 7));
  const selectedDate = params.date && parseBusinessDate(params.date) && params.date.startsWith(monthKey) ? params.date : monthKey === today.slice(0, 7) ? today : `${monthKey}-01`;
  const data = await getCalendarData(user.id, monthKey, selectedDate);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <p className="text-sm font-medium text-primary">Learning calendar</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">打卡日历</h1><p className="mt-2 text-muted-foreground">颜色越深，代表当天完成的题目越多。</p>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <MonthCalendar counts={data.counts} monthKey={monthKey} selectedDate={selectedDate} />
        <section className="rounded-3xl border bg-card p-6 shadow-sm"><p className="text-sm text-muted-foreground">{selectedDate}</p><h2 className="mt-1 text-xl font-semibold">完成 {data.selectedProblems.length} 题</h2><div className="mt-5 space-y-3">{data.selectedProblems.length ? data.selectedProblems.map((problem) => <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-4" key={problem.id}><span className="grid size-8 place-items-center rounded-full bg-emerald-500/10 text-emerald-600"><Check className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">#{problem.problemNumber} {problem.problemTitle}</p>{problem.note && <p className="truncate text-xs text-muted-foreground">{problem.note}</p>}</div><Badge variant="secondary">{labels[problem.difficulty]}</Badge></div>) : <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">这天没有刷题记录</div>}</div></section>
      </div>
    </main>
  );
}
