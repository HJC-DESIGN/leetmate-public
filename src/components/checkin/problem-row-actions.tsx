"use client";

import { useActionState } from "react";
import { LoaderCircle, Pencil, Trash2 } from "lucide-react";
import { deleteProblemAction, editProblemAction, type ProblemActionState } from "@/app/(app)/checkin/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type EditableRecord = {
  id: string;
  problemNumber: number;
  problemTitle: string;
  problemSlug: string | null;
  problemUrl: string | null;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  solvedDate: string;
  note: string | null;
};

export function ProblemRowActions({ record }: { record: EditableRecord }) {
  const [state, action, pending] = useActionState(editProblemAction, {} as ProblemActionState);

  return (
    <div className="flex items-center justify-end gap-1">
      <Dialog>
        <DialogTrigger render={<Button aria-label="编辑打卡" size="icon-sm" variant="ghost" />}><Pencil /></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>编辑打卡记录</DialogTitle><DialogDescription>修改题目信息不会重复增加积分。</DialogDescription></DialogHeader>
          <form action={action} className="space-y-4">
            <input name="recordId" type="hidden" value={record.id} />
            <input name="problemSlug" type="hidden" value={record.problemSlug ?? ""} />
            <div className="grid grid-cols-[110px_1fr] gap-3">
              <div className="space-y-2"><Label>题号</Label><Input defaultValue={record.problemNumber} name="problemNumber" required type="number" /></div>
              <div className="space-y-2"><Label>名称</Label><Input defaultValue={record.problemTitle} name="problemTitle" required /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>难度</Label><select className="h-9 w-full rounded-lg border bg-transparent px-3 text-sm" defaultValue={record.difficulty} name="difficulty"><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option></select></div>
              <div className="space-y-2"><Label>日期</Label><Input defaultValue={record.solvedDate} name="solvedDate" required type="date" /></div>
            </div>
            <div className="space-y-2"><Label>链接</Label><Input defaultValue={record.problemUrl ?? ""} name="problemUrl" type="url" /></div>
            <div className="space-y-2"><Label>备注</Label><Textarea defaultValue={record.note ?? ""} name="note" /></div>
            {state.message && <p className={state.success ? "text-sm text-emerald-600" : "text-sm text-destructive"}>{state.message}</p>}
            <DialogFooter><DialogClose render={<Button variant="outline" />}>关闭</DialogClose><Button disabled={pending} type="submit">{pending && <LoaderCircle className="animate-spin" />}保存</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <form action={deleteProblemAction}>
        <input name="recordId" type="hidden" value={record.id} />
        <Button aria-label="删除打卡并撤销积分" size="icon-sm" type="submit" variant="ghost"><Trash2 className="text-destructive" /></Button>
      </form>
    </div>
  );
}
