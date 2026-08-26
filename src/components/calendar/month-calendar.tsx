import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buildMonthGrid, shiftMonth } from "@/lib/calendar";
import { cn } from "@/lib/utils";

const intensity = [
  "bg-muted/60 text-muted-foreground",
  "bg-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  "bg-emerald-400 text-emerald-950 dark:bg-emerald-800 dark:text-emerald-100",
  "bg-emerald-600 text-white dark:bg-emerald-600",
];

export function MonthCalendar({ monthKey, selectedDate, counts }: { monthKey: string; selectedDate: string; counts: ReadonlyMap<string, number> }) {
  const days = buildMonthGrid(monthKey, counts);
  const [year, month] = monthKey.split("-");
  return (
    <section className="rounded-3xl border bg-card p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <Link aria-label="上个月" className="grid size-9 place-items-center rounded-lg hover:bg-muted" href={`/calendar?month=${shiftMonth(monthKey, -1)}`}><ChevronLeft className="size-4" /></Link>
        <h2 className="font-semibold">{year} 年 {Number(month)} 月</h2>
        <Link aria-label="下个月" className="grid size-9 place-items-center rounded-lg hover:bg-muted" href={`/calendar?month=${shiftMonth(monthKey, 1)}`}><ChevronRight className="size-4" /></Link>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-muted-foreground">{["一", "二", "三", "四", "五", "六", "日"].map((day) => <span className="py-2" key={day}>周{day}</span>)}</div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((cell, index) => cell ? (
          <Link
            aria-label={`${cell.date}，完成 ${cell.count} 题`}
            className={cn("grid aspect-square min-h-10 place-items-center rounded-xl text-sm font-medium transition hover:ring-2 hover:ring-primary/40", intensity[Math.min(cell.count, 3)], selectedDate === cell.date && "ring-2 ring-primary ring-offset-2 ring-offset-card")}
            href={`/calendar?month=${monthKey}&date=${cell.date}`}
            key={cell.date}
          >
            {cell.day}
          </Link>
        ) : <span key={`empty-${index}`} />)}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2 text-xs text-muted-foreground"><span>少</span>{intensity.map((className, index) => <span aria-label={`${index} 级强度`} className={cn("size-4 rounded", className)} key={className} />)}<span>多</span></div>
    </section>
  );
}
