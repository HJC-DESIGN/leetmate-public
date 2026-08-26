import type { Metadata } from "next";
import { Coins, Gift, History } from "lucide-react";
import Link from "next/link";
import { CreateRewardDialog, DeactivateRewardButton, ManageRewardDialog, RedeemRewardButton } from "@/components/rewards/reward-controls";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/session";
import { getRewardStore } from "@/services/reward.service";

export const metadata: Metadata = { title: "积分商城" };

export default async function RewardsPage() {
  const user = await requireUser();
  const store = await getRewardStore(user.id);
  if (!store) return <main className="mx-auto max-w-xl px-5 py-16 text-center"><Gift className="mx-auto mb-4 text-primary" /><h1 className="text-2xl font-semibold">加入小组后创建共同奖励</h1><Link className={buttonVariants() + " mt-6"} href="/group">创建或加入小组</Link></main>;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-primary">Reward store</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">积分商城</h1><p className="mt-2 text-muted-foreground">你们自己定义值得期待的小奖励。</p></div><div className="flex gap-2"><Link className={buttonVariants({ variant: "outline" })} href="/rewards/history"><History /> 兑换记录</Link><CreateRewardDialog /></div></div>
      <section className="mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-white shadow-lg shadow-amber-500/15"><p className="text-sm text-white/80">你的当前积分</p><p className="mt-1 flex items-center gap-2 text-4xl font-semibold"><Coins /> {store.points}</p><p className="mt-3 text-sm text-white/80">积分来自可追踪流水，兑换后会立即扣除。</p></section>
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {store.rewards.length ? store.rewards.map((reward, index) => {
          const canAfford = store.points >= reward.cost;
          const shortage = Math.max(0, reward.cost - store.points);
          return <article className="flex min-h-64 flex-col rounded-3xl border bg-card p-5 shadow-sm" key={reward.id}><div className="flex items-start justify-between"><span className={`grid size-12 place-items-center rounded-2xl ${index % 3 === 0 ? "bg-amber-500/10 text-amber-600" : index % 3 === 1 ? "bg-rose-500/10 text-rose-600" : "bg-primary/10 text-primary"}`}><Gift /></span><div className="flex"><ManageRewardDialog reward={reward} /><DeactivateRewardButton rewardId={reward.id} /></div></div><h2 className="mt-5 text-lg font-semibold">{reward.name}</h2><p className="mt-2 flex-1 text-sm text-muted-foreground">{reward.description || "你们共同约定的奖励"}</p><div className="mb-4 mt-5 flex items-end justify-between"><p className="text-2xl font-semibold text-amber-600">{reward.cost}<span className="ml-1 text-xs font-normal text-muted-foreground">积分</span></p>{!canAfford && <p className="text-xs text-muted-foreground">还差 {shortage} 分</p>}</div><RedeemRewardButton canAfford={canAfford} rewardId={reward.id} /></article>;
        }) : <div className="col-span-full rounded-3xl border border-dashed p-14 text-center"><Gift className="mx-auto mb-4 text-muted-foreground" /><p className="font-medium">你们还没有创建奖励</p><p className="mt-2 text-sm text-muted-foreground">一起设置一个想兑换的奖励吧。</p><div className="mt-5"><CreateRewardDialog /></div></div>}
      </section>
    </main>
  );
}
