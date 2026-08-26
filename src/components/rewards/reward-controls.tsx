"use client";

import { useActionState } from "react";
import { Gift, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createRewardAction,
  deactivateRewardAction,
  editRewardAction,
  redeemRewardAction,
  type RewardActionState,
} from "@/app/(app)/rewards/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type RewardData = { id: string; name: string; description: string | null; cost: number };

function Fields({ reward }: { reward?: RewardData }) {
  return <><div className="space-y-2"><Label>奖励名称</Label><Input defaultValue={reward?.name} name="name" placeholder="请喝奶茶" required /></div><div className="space-y-2"><Label>描述</Label><Textarea defaultValue={reward?.description ?? ""} name="description" placeholder="可以让对方请一杯任意奶茶" /></div><div className="space-y-2"><Label>兑换积分</Label><Input defaultValue={reward?.cost ?? 20} min={1} name="cost" required type="number" /></div></>;
}

function StateMessage({ state }: { state: RewardActionState }) {
  const message = state.message ?? Object.values(state.errors ?? {})[0]?.[0];
  return message ? <p className={state.success ? "text-sm text-emerald-600" : "text-sm text-destructive"}>{message}</p> : null;
}

export function CreateRewardDialog() {
  const [state, action, pending] = useActionState(createRewardAction, {} as RewardActionState);
  return <Dialog><DialogTrigger render={<Button />}><Plus /> 创建奖励</DialogTrigger><DialogContent><DialogHeader><DialogTitle>一起设定新奖励</DialogTitle><DialogDescription>奖励由你们两个人约定，不涉及支付或真实商品。</DialogDescription></DialogHeader><form action={action} className="space-y-4"><Fields /><StateMessage state={state} /><DialogFooter><DialogClose render={<Button variant="outline" />}>关闭</DialogClose><Button disabled={pending} type="submit">{pending && <LoaderCircle className="animate-spin" />}保存</Button></DialogFooter></form></DialogContent></Dialog>;
}

export function ManageRewardDialog({ reward }: { reward: RewardData }) {
  const [state, action, pending] = useActionState(editRewardAction, {} as RewardActionState);
  return <Dialog><DialogTrigger render={<Button aria-label="编辑奖励" size="icon-sm" variant="ghost" />}><Pencil /></DialogTrigger><DialogContent><DialogHeader><DialogTitle>编辑奖励</DialogTitle><DialogDescription>修改只影响之后的兑换，历史记录保留当时积分。</DialogDescription></DialogHeader><form action={action} className="space-y-4"><input name="rewardId" type="hidden" value={reward.id} /><Fields reward={reward} /><StateMessage state={state} /><DialogFooter><DialogClose render={<Button variant="outline" />}>关闭</DialogClose><Button disabled={pending} type="submit">{pending && <LoaderCircle className="animate-spin" />}保存</Button></DialogFooter></form></DialogContent></Dialog>;
}

export function DeactivateRewardButton({ rewardId }: { rewardId: string }) {
  return <form action={deactivateRewardAction}><input name="rewardId" type="hidden" value={rewardId} /><Button aria-label="下架奖励" size="icon-sm" type="submit" variant="ghost"><Trash2 className="text-destructive" /></Button></form>;
}

export function RedeemRewardButton({ rewardId, canAfford }: { rewardId: string; canAfford: boolean }) {
  const [state, action, pending] = useActionState(redeemRewardAction, {} as RewardActionState);
  return <form action={action} className="space-y-2"><input name="rewardId" type="hidden" value={rewardId} /><Button className="w-full" disabled={!canAfford || pending} type="submit">{pending ? <LoaderCircle className="animate-spin" /> : <Gift />}兑换</Button>{state.message && <p className={state.success ? "text-center text-xs text-emerald-600" : "text-center text-xs text-destructive"}>{state.message}</p>}</form>;
}
