import { Check, Flame, Heart, Plus, Settings2, Ticket } from "lucide-react";
import Link from "next/link";
import { GroupOnboarding } from "@/components/group/group-onboarding";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { requireUser } from "@/lib/session";
import { getDashboardData } from "@/services/dashboard.service";

const difficulty = { EASY: "Easy", MEDIUM: "Medium", HARD: "Hard" } as const;

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getDashboardData(user.id);

  if (!data) {
    return <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8"><p className="text-sm font-medium text-primary">你好，{user.username}</p><h1 className="mb-8 mt-2 text-3xl font-semibold tracking-tight">和谁一起坚持刷题？</h1><GroupOnboarding username={user.username} /></main>;
  }

  const [me, partner] = data.members;
  const progress = data.totalGoalToday ? Math.min(100, Math.round((data.totalSolvedToday / data.totalGoalToday) * 100)) : 0;
  const todayProblems = data.members.flatMap((member) => member.todayProblems.map((problem) => ({ ...problem, username: member.username })));

  return (
    <main className="mx-auto max-w-6xl px-5 pb-28 pt-8 sm:px-8 lg:pb-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm text-muted-foreground">今天 · {data.today}</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Good day，{me.username} 👋</h1></div>
        <Link className={buttonVariants({ variant: "outline" })} href="/settings"><Settings2 /> 每日目标</Link>
      </div>

      <section className="mt-7 rounded-3xl bg-gradient-to-br from-primary to-violet-500 p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div><p className="text-sm text-primary-foreground/75">Together streak</p><h2 className="mt-2 flex items-center gap-2 text-3xl font-semibold"><Heart className="fill-current" /> 双人连续打卡 {data.groupStreak.current} 天</h2><p className="mt-2 text-sm text-primary-foreground/75">共同历史最长 {data.groupStreak.longest} 天</p></div>
          {partner ? <Badge className="border-white/20 bg-white/15 px-3 py-1.5 text-white">{data.group.name}</Badge> : <Link className="rounded-xl bg-white/15 px-4 py-2 text-sm font-medium" href="/group"><Ticket className="mr-2 inline size-4" />邀请搭档 {data.group.inviteCode}</Link>}
        </div>
      </section>

      <section className="mt-5 grid gap-5 md:grid-cols-2">
        {[me, partner].map((member, index) => member ? (
          <article className="rounded-3xl border bg-card p-6 shadow-sm" key={member.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3"><Avatar className="size-11"><AvatarImage alt={member.username} src={member.avatar ?? undefined} /><AvatarFallback>{member.username.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar><div><p className="font-semibold">{member.username}</p><p className="text-xs text-muted-foreground">{index === 0 ? "我" : "搭档"}</p></div></div>
              <p className="flex items-center gap-1 text-sm font-medium text-orange-500"><Flame className="size-4 fill-current" /> {member.streak.current} 天</p>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div><p className="text-2xl font-semibold tabular-nums">{member.todaySolved}/{member.todayGoal}</p><p className="mt-1 text-xs text-muted-foreground">今日目标</p></div>
              <div><p className="text-2xl font-semibold tabular-nums text-emerald-600">+{member.todaySolved}</p><p className="mt-1 text-xs text-muted-foreground">今日积分</p></div>
              <div><p className="text-2xl font-semibold tabular-nums text-amber-600">{member.points}</p><p className="mt-1 text-xs text-muted-foreground">当前积分</p></div>
            </div>
            <Progress className="mt-5" value={Math.min(100, Math.round((member.todaySolved / member.todayGoal) * 100))} />
            <p className="mt-3 text-xs text-muted-foreground">{member.todaySolved >= 1 ? "今日打卡成功 ✓" : index === 0 ? "今天还没有开始刷题" : "搭档今天还没打卡"}</p>
          </article>
        ) : (
          <article className="grid min-h-56 place-items-center rounded-3xl border border-dashed bg-card p-6 text-center" key="waiting"><div><Ticket className="mx-auto mb-3 text-amber-500" /><p className="font-medium">等待搭档加入</p><p className="mt-2 text-sm text-muted-foreground">邀请码 {data.group.inviteCode}</p><Link className={buttonVariants({ variant: "outline", size: "sm" }) + " mt-4"} href="/group">查看邀请方式</Link></div></article>
        ))}
      </section>

      <section className="mt-5 rounded-3xl border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between"><div><h2 className="font-semibold">今日共同进度</h2><p className="mt-1 text-sm text-muted-foreground">共同完成 {data.totalSolvedToday} / {data.totalGoalToday} 题</p></div><span className="text-2xl font-semibold tabular-nums text-primary">{progress}%</span></div>
        <Progress className="mt-4" value={progress} />
      </section>

      <section className="mt-5 rounded-3xl border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between"><div><h2 className="font-semibold">今天完成的题目</h2><p className="mt-1 text-sm text-muted-foreground">一眼看到你们今天是否已经行动。</p></div><Link className={buttonVariants({ variant: "ghost", size: "sm" })} href="/history">全部记录</Link></div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {todayProblems.length === 0 ? <div className="col-span-2 rounded-2xl bg-muted/60 p-8 text-center text-sm text-muted-foreground">今天还没有开始刷题，完成第一道题吧。</div> : todayProblems.map((problem) => <div className="flex items-center gap-3 rounded-2xl bg-muted/55 p-4" key={problem.id}><span className="grid size-8 place-items-center rounded-full bg-emerald-500/10 text-emerald-600"><Check className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">#{problem.problemNumber} {problem.problemTitle}</p><p className="text-xs text-muted-foreground">{problem.username} · {difficulty[problem.difficulty]}</p></div></div>)}
        </div>
      </section>

      <Link className={buttonVariants({ size: "lg" }) + " fixed bottom-20 left-1/2 z-20 h-12 -translate-x-1/2 px-6 shadow-xl sm:static sm:mt-6 sm:inline-flex sm:translate-x-0"} href="/checkin"><Plus /> 完成一道题</Link>
    </main>
  );
}
