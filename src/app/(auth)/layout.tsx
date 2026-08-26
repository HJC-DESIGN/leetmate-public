import { Braces, Heart } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-2">
      <section className="hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <Link className="flex items-center gap-2 font-semibold" href="/">
          <span className="grid size-9 place-items-center rounded-xl bg-white/15"><Heart className="size-4 fill-current" /></span>
          LeetMate
        </Link>
        <div className="max-w-lg">
          <Braces className="mb-6 size-10 opacity-70" />
          <blockquote className="text-4xl font-medium leading-tight tracking-tight">
            “Consistency beats intensity.”
          </blockquote>
          <p className="mt-5 text-lg text-primary-foreground/75">今天完成一题，也是在和搭档共同守住一天。</p>
        </div>
        <p className="text-sm text-primary-foreground/65">双人刷题 · 共同连续 · 自定义奖励</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">{children}</section>
    </main>
  );
}
