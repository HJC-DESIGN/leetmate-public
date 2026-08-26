"use client";

import { useActionState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { updateGoalAction, type SettingsActionState } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function GoalForm({ currentGoal }: { currentGoal: number }) {
  const [state, action, pending] = useActionState(updateGoalAction, {} as SettingsActionState);
  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2"><Label htmlFor="targetCount">每日刷题目标</Label><Input defaultValue={currentGoal} id="targetCount" max={99} min={1} name="targetCount" required type="number" /><p className="text-xs text-muted-foreground">完成 1 题即可维持连续打卡；目标只用于衡量今天的计划进度。</p></div>
      {state.message && <p className={state.success ? "text-sm text-emerald-600" : "text-sm text-destructive"}>{state.message}</p>}
      <Button disabled={pending} type="submit">{pending ? <LoaderCircle className="animate-spin" /> : <Save />}保存目标</Button>
    </form>
  );
}
