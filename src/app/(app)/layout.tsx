import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { logoutAction } from "@/app/(app)/actions";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-6"><Link className="font-semibold tracking-tight" href="/dashboard">LeetMate</Link><nav className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex"><Link className="hover:text-foreground" href="/dashboard">首页</Link><Link className="hover:text-foreground" href="/history">记录</Link><Link className="hover:text-foreground" href="/calendar">日历</Link><Link className="hover:text-foreground" href="/statistics">统计</Link><Link className="hover:text-foreground" href="/rewards">商城</Link><Link className="hover:text-foreground" href="/group">小组</Link><Link className="hover:text-foreground" href="/settings">设置</Link></nav></div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">{user.username}</span>
            <ThemeToggle />
            <form action={logoutAction}>
              <Button aria-label="退出登录" size="icon" type="submit" variant="ghost"><LogOut /></Button>
            </form>
          </div>
        </div>
      </header>
      <div className="pb-20 lg:pb-0">{children}</div>
      <MobileNavigation />
    </div>
  );
}
