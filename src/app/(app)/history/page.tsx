import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { ProblemRowActions } from "@/components/checkin/problem-row-actions";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatBusinessDate } from "@/lib/date";
import { requireUser } from "@/lib/session";
import { problemHistoryQuerySchema } from "@/schemas/problem.schema";
import { getProblemHistory } from "@/services/problem.service";

export const metadata: Metadata = { title: "刷题记录" };

const difficultyLabel = { EASY: "Easy", MEDIUM: "Medium", HARD: "Hard" } as const;

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ difficulty?: string; sort?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const parsed = problemHistoryQuerySchema.safeParse(params);
  const query = parsed.success ? parsed.data : { sort: "date" as const };
  const records = await getProblemHistory(user.id, query);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm font-medium text-primary">Problem history</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">刷题记录</h1><p className="mt-2 text-muted-foreground">每条有效记录都对应一笔 +1 积分流水。</p></div>
        <Link className={buttonVariants()} href="/checkin">+ 完成一道题</Link>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {[undefined, "EASY", "MEDIUM", "HARD"].map((difficulty) => <Link className={buttonVariants({ variant: query.difficulty === difficulty ? "default" : "outline", size: "sm" })} href={difficulty ? `/history?difficulty=${difficulty}&sort=${query.sort}` : `/history?sort=${query.sort}`} key={difficulty ?? "ALL"}>{difficulty ? difficultyLabel[difficulty as keyof typeof difficultyLabel] : "全部"}</Link>)}
        <span className="mx-1 hidden h-7 w-px bg-border sm:block" />
        {[['date','按日期'],['number','按题号'],['difficulty','按难度']].map(([value,label]) => <Link className={buttonVariants({ variant: query.sort === value ? "secondary" : "ghost", size: "sm" })} href={`/history?sort=${value}${query.difficulty ? `&difficulty=${query.difficulty}` : ""}`} key={value}>{label}</Link>)}
      </div>
      <div className="mt-6 overflow-hidden rounded-3xl border bg-card">
        {records.length === 0 ? <div className="p-12 text-center"><p className="font-medium">还没有符合条件的题目</p><p className="mt-2 text-sm text-muted-foreground">完成第一道题吧。</p></div> : records.map((record, index) => (
          <article className={`grid items-center gap-3 p-4 sm:grid-cols-[110px_1fr_auto_auto] sm:px-6 ${index ? "border-t" : ""}`} key={record.id}>
            <time className="text-sm text-muted-foreground">{formatBusinessDate(record.solvedDate)}</time>
            <div className="min-w-0"><p className="truncate font-medium">#{record.problemNumber} {record.problemTitle}</p>{record.note && <p className="mt-1 truncate text-xs text-muted-foreground">{record.note}</p>}</div>
            <div className="flex items-center gap-2"><Badge variant="secondary">{difficultyLabel[record.difficulty]}</Badge><span className="text-sm font-medium text-emerald-600">+1</span>{record.problemUrl && <a aria-label="打开 LeetCode" href={record.problemUrl} rel="noreferrer" target="_blank"><ExternalLink className="size-4 text-muted-foreground" /></a>}</div>
            <ProblemRowActions record={{ ...record, solvedDate: formatBusinessDate(record.solvedDate) }} />
          </article>
        ))}
      </div>
    </main>
  );
}
