"use client";

import { useActionState } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { cancelRedemptionAction, fulfillRedemptionAction, type RewardActionState } from "@/app/(app)/rewards/actions";
import { Button } from "@/components/ui/button";

export function RedemptionControls({ redemptionId, isRedeemer }: { redemptionId: string; isRedeemer: boolean }) {
  const serverAction = isRedeemer ? cancelRedemptionAction : fulfillRedemptionAction;
  const [state, action, pending] = useActionState(serverAction, {} as RewardActionState);
  return <form action={action} className="flex flex-col items-end gap-1"><input name="redemptionId" type="hidden" value={redemptionId} /><Button disabled={pending} size="sm" type="submit" variant={isRedeemer ? "outline" : "default"}>{pending ? <LoaderCircle className="animate-spin" /> : isRedeemer ? <X /> : <Check />}{isRedeemer ? "取消兑换" : "确认已兑现"}</Button>{state.message && <p className={state.success ? "text-xs text-emerald-600" : "text-xs text-destructive"}>{state.message}</p>}</form>;
}
