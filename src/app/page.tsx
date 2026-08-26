import { ArrowRight, CheckCircle2, Flame, Heart, Sparkles } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_top,oklch(0.93_0.06_285),transparent_70%)] dark:bg-[radial-gradient(circle_at_top,oklch(0.3_0.08_285),transparent_70%)]" />
      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link className="flex items-center gap-2 font-semibold tracking-tight" href="/">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Heart className="size-4 fill-current" />
          </span>
          LeetMate
        </Link>
        <nav className="flex items-center gap-2" aria-label="账户导航">
          <Link className={buttonVariants({ variant: "ghost" })} href="/login">
            登录
          </Link>
          <Link className={buttonVariants()} href="/register">
            开始使用
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1.5 text-sm text-muted-foreground shadow-sm backdrop-blur">
            <Sparkles className="size-4 text-amber-500" />
            每题 1 分，和搭档一起走得更远
          </div>
          <h1 className="max-w-2xl text-balance text-5xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">
            今天的题，<span className="text-primary">一起完成。</span>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-muted-foreground">
            邀请一位搭档，记录每天完成的 LeetCode 题目，守住你们的共同连续打卡，并用积分兑换彼此约定的小奖励。
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link className={cn(buttonVariants({ size: "lg" }), "h-11 px-5")} href="/register">
              创建双人小组 <ArrowRight className="size-4" />
            </Link>
            <Link className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5")} href="/login">
              已有账号，去登录
            </Link>
          </div>
          <ul className="mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
            {['手动记录，10 秒打卡', '真实双账号异地使用', '积分流水全程可追踪'].map((item) => (
              <li className="flex items-center gap-2" key={item}>
                <CheckCircle2 className="size-4 text-emerald-500" /> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-primary/10 blur-2xl" />
          <div className="rounded-[2rem] border bg-card/95 p-5 shadow-2xl shadow-primary/10 backdrop-blur sm:p-7">
            <div className="flex items-center justify-between border-b pb-5">
              <div>
                <p className="text-sm text-muted-foreground">今天 · 8月25日</p>
                <p className="mt-1 text-lg font-semibold">共同进度</p>
              </div>
              <div className="rounded-full bg-rose-500/10 px-3 py-1.5 text-sm font-medium text-rose-600 dark:text-rose-400">
                <Heart className="mr-1 inline size-4 fill-current" /> 共同 17 天
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 py-5">
              {[
                { name: 'Jianchao', solved: 3, goal: 3, streak: 21 },
                { name: '搭档', solved: 2, goal: 3, streak: 17 },
              ].map((member) => (
                <article className="rounded-2xl bg-muted/55 p-4" key={member.name}>
                  <div className="mb-5 flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-full bg-primary/10 font-semibold text-primary">
                      {member.name.slice(0, 1)}
                    </div>
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-xs text-muted-foreground">
                        <Flame className="inline size-3.5 text-orange-500" /> {member.streak} 天
                      </p>
                    </div>
                  </div>
                  <p className="text-2xl font-semibold">{member.solved} / {member.goal}</p>
                  <p className="mt-1 text-xs text-muted-foreground">今日目标 · +{member.solved} 分</p>
                </article>
              ))}
            </div>
            <div className="rounded-2xl border p-4">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium">Together today</span>
                <span className="text-muted-foreground">5 / 6 题</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-5/6 rounded-full bg-gradient-to-r from-primary to-violet-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-primary px-4 py-3 text-primary-foreground">
              <span className="font-medium">+ 完成一道题</span>
              <span className="text-sm opacity-80">打卡获得 +1</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
