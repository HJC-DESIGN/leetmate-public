"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="grid min-h-[70dvh] place-items-center px-5"><div className="max-w-sm text-center"><AlertTriangle className="mx-auto mb-4 size-10 text-amber-500" /><h1 className="text-2xl font-semibold">页面暂时没有加载成功</h1><p className="mt-3 text-sm text-muted-foreground">请检查网络后重试。如果问题持续，请确认数据库环境变量和迁移状态。</p><Button className="mt-6" onClick={reset}>重新加载</Button></div></main>;
}
