"use client";

import { CalendarDays, CheckCircle2, Gift, Home, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  ["首页", "/dashboard", Home],
  ["打卡", "/checkin", CheckCircle2],
  ["日历", "/calendar", CalendarDays],
  ["商城", "/rewards", Gift],
  ["我的", "/settings", UserRound],
] as const;

export function MobileNavigation() {
  const pathname = usePathname();
  return <nav aria-label="移动端主导航" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 px-2 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-2 backdrop-blur lg:hidden">{items.map(([label, href, Icon]) => { const active = pathname === href || pathname.startsWith(`${href}/`); return <Link className={cn("flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] text-muted-foreground", active && "font-medium text-primary")} href={href} key={href}><Icon className="size-5" />{label}</Link>; })}</nav>;
}
