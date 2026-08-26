import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return <main className="grid min-h-dvh place-items-center px-5"><div className="text-center"><p className="text-sm font-medium text-primary">404</p><h1 className="mt-2 text-3xl font-semibold">没有找到这个页面</h1><p className="mt-3 text-muted-foreground">链接可能已失效，或者页面已经移动。</p><Link className={buttonVariants() + " mt-6"} href="/dashboard">返回首页</Link></div></main>;
}
