import type { Metadata } from "next";
import { ArrowLeft, Check, Clock3, X } from "lucide-react";
import Link from "next/link";
import { RedemptionControls } from "@/components/rewards/redemption-controls";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/session";
import { getRewardHistory } from "@/services/reward.service";

export const metadata: Metadata = { title: "兑换记录" };
const status = {
  PENDING: { label: "待兑现", icon: Clock3, className: "text-amber-600" },
  FULFILLED: { label: "已兑现", icon: Check, className: "text-emerald-600" },
  CANCELLED: { label: "已取消", icon: X, className: "text-muted-foreground" },
} as const;

export default async function RewardHistoryPage() {
  const user = await requireUser();
  const history = await getRewardHistory(user.id);
  return <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8"><Link className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground" href="/rewards"><ArrowLeft className="size-4" /> 返回商城</Link><p className="text-sm font-medium text-primary">Reward history</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">兑换记录</h1><div className="mt-8 overflow-hidden rounded-3xl border bg-card">{history.length ? history.map((item, index) => { const config = status[item.status]; const Icon = config.icon; return <article className={`grid items-center gap-4 p-5 sm:grid-cols-[100px_1fr_auto_auto] ${index ? "border-t" : ""}`} key={item.id}><time className="text-sm text-muted-foreground">{item.redeemedAt.toLocaleDateString("zh-CN")}</time><div><p className="font-medium">{item.reward.name}</p><p className="text-xs text-muted-foreground">兑换人：{item.redeemedBy.username}{item.fulfilledBy ? ` · 兑现人：${item.fulfilledBy.username}` : ""}</p></div><p className="font-semibold text-amber-600">-{item.cost} 分</p><div className="flex min-w-32 flex-col items-end gap-2"><Badge variant="secondary"><Icon className={`size-3 ${config.className}`} />{config.label}</Badge>{item.status === "PENDING" && <RedemptionControls isRedeemer={item.redeemedById === user.id} redemptionId={item.id} />}</div></article>; }) : <div className="p-14 text-center text-sm text-muted-foreground">还没有兑换记录</div>}</div></main>;
}
