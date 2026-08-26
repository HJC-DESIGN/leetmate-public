"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check, LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { addProblemAction, type ProblemActionState } from "@/app/(app)/checkin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: ProblemActionState = {};

function ErrorText({ errors }: { errors?: string[] }) {
  return errors?.[0] ? <p className="text-xs text-destructive">{errors[0]}</p> : null;
}

export function ProblemForm({ defaultDate }: { defaultDate: string }) {
  const [state, action, pending] = useActionState(addProblemAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      toast.success("打卡成功", { description: state.message });
    }
  }, [state.success, state.message]);

  return (
    <form action={action} className="space-y-5" ref={formRef}>
      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <div className="space-y-2">
          <Label htmlFor="problemNumber">题目编号</Label>
          <Input id="problemNumber" min={1} name="problemNumber" placeholder="146" required type="number" />
          <ErrorText errors={state.errors?.problemNumber} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="problemTitle">题目名称</Label>
          <Input id="problemTitle" name="problemTitle" placeholder="LRU Cache" required />
          <ErrorText errors={state.errors?.problemTitle} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="difficulty">难度</Label>
          <select className="h-9 w-full rounded-lg border bg-transparent px-3 text-sm outline-none focus:ring-3 focus:ring-ring/30" defaultValue="MEDIUM" id="difficulty" name="difficulty">
            <option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="solvedDate">完成日期</Label>
          <Input defaultValue={defaultDate} id="solvedDate" name="solvedDate" required type="date" />
          <ErrorText errors={state.errors?.solvedDate} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="problemUrl">题目链接（可选）</Label>
        <Input id="problemUrl" name="problemUrl" placeholder="https://leetcode.com/problems/lru-cache/" type="url" />
        <input name="problemSlug" type="hidden" value="" />
        <ErrorText errors={state.errors?.problemUrl} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="note">备注（可选）</Label>
        <Textarea id="note" name="note" placeholder="滑动窗口、二刷、需要重新看……" rows={3} />
      </div>
      {state.message && (
        <p className={`rounded-xl px-4 py-3 text-sm ${state.success ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-destructive/10 text-destructive"}`} role="status">
          {state.success && <Check className="mr-1 inline size-4" />} {state.message}
        </p>
      )}
      <Button className="h-11 w-full text-base" disabled={pending} type="submit">
        {pending ? <LoaderCircle className="animate-spin" /> : <Plus />} 完成一道题 · +1
      </Button>
    </form>
  );
}
