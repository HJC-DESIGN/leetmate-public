import type { Metadata } from "next";
import { CalendarCheck2, Coins, Flame, Medal, Target, TrendingUp } from "lucide-react";
import Link from "next/link";
import { ProgressCharts } from "@/components/statistics/progress-charts";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/session";
import { getStatisticsData } from "@/services/statistics.service";

export const metadata: Metadata = { title: "数据统计" };

export default async function StatisticsPage() {
  const user = await requireUser();
  const data = await getStatisticsData(user.id);
  if (!data) return <main className="mx-auto max-w-xl px-5 py-16 text-center"><TrendingUp className="mx-auto mb-4 text-primary" /><h1 className="text-2xl font-semibold">加入小组后查看统计</h1><Link className={buttonVariants() + " mt-6"} href="/group">创建或加入小组</Link></main>;
  const cards = [
    ["累计刷题", data.totalSolved, Target, "text-primary"],
    ["本周完成", data.weekSolved, CalendarCheck2, "text-emerald-600"],
    ["本月完成", data.monthSolved, TrendingUp, "text-sky-600"],
    ["当前积分", data.currentPoints, Coins, "text-amber-600"],
    ["当前连续", `${data.streak.current} 天`, Flame, "text-orange-600"],
    ["历史最长", `${data.streak.longest} 天`, Medal, "text-violet-600"],
  ] as const;
  const totalDifficulty = Object.values(data.difficulty).reduce((sum, value) => sum + value, 0) || 1;
  return <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8"><p className="text-sm font-medium text-primary">Statistics</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">数据统计</h1><p className="mt-2 text-muted-foreground">看见积累，也看见你们共同坚持的节奏。</p><section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([label, value, Icon, color]) => <article className="rounded-3xl border bg-card p-5 shadow-sm" key={label}><Icon className={`mb-5 ${color}`} /><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p></article>)}</section><div className="mt-5"><ProgressCharts members={data.chartMembers} monthly={data.monthly} weekly={data.weekly} /></div><section className="mt-5 grid gap-5 md:grid-cols-2"><article className="rounded-3xl border bg-card p-6 shadow-sm"><h2 className="font-semibold">难度分布</h2><div className="mt-5 space-y-4">{([['EASY','Easy','bg-emerald-500'],['MEDIUM','Medium','bg-amber-500'],['HARD','Hard','bg-rose-500']] as const).map(([key,label,color]) => <div key={key}><div className="mb-2 flex justify-between text-sm"><span>{label}</span><span className="text-muted-foreground">{data.difficulty[key]} 题</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${color}`} style={{ width: `${(data.difficulty[key] / totalDifficulty) * 100}%` }} /></div></div>)}</div></article><article className="rounded-3xl border bg-card p-6 shadow-sm"><h2 className="font-semibold">积分概览</h2><div className="mt-6 grid grid-cols-2 gap-4"><div className="rounded-2xl bg-amber-500/10 p-5"><p className="text-sm text-muted-foreground">累计获得</p><p className="mt-2 text-3xl font-semibold text-amber-600">{data.totalEarned}</p></div><div className="rounded-2xl bg-primary/10 p-5"><p className="text-sm text-muted-foreground">当前可用</p><p className="mt-2 text-3xl font-semibold text-primary">{data.currentPoints}</p></div></div><p className="mt-4 text-xs text-muted-foreground">当前积分包含打卡、兑换、退款与反向流水的完整合计。</p></article></section></main>;
}
