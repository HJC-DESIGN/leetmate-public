"use client";

import { useActionState } from "react";
import { LoaderCircle, Plus, TicketCheck } from "lucide-react";
import { createGroupAction, joinGroupAction, type GroupActionState } from "@/app/(app)/group/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: GroupActionState = {};

function Message({ state }: { state: GroupActionState }) {
  const message = state.message ?? Object.values(state.errors ?? {})[0]?.[0];
  return message ? <p className="text-sm text-destructive" role="alert">{message}</p> : null;
}

export function GroupOnboarding({ username }: { username: string }) {
  const [createState, createAction, creating] = useActionState(createGroupAction, initialState);
  const [joinState, joinAction, joining] = useActionState(joinGroupAction, initialState);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="rounded-3xl">
        <CardHeader>
          <div className="mb-3 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Plus /></div>
          <CardTitle>创建双人刷题小组</CardTitle>
          <CardDescription>创建后会生成 6 位邀请码和邀请链接。</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="group-name">小组名称</Label>
              <Input defaultValue={`${username} 的刷题小组`} id="group-name" name="name" required />
            </div>
            <input name="timezone" type="hidden" value="Asia/Shanghai" />
            <Message state={createState} />
            <Button className="w-full" disabled={creating} type="submit">
              {creating ? <LoaderCircle className="animate-spin" /> : <Plus />} 创建小组
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-3xl">
        <CardHeader>
          <div className="mb-3 grid size-11 place-items-center rounded-2xl bg-amber-500/10 text-amber-600"><TicketCheck /></div>
          <CardTitle>加入朋友的小组</CardTitle>
          <CardDescription>输入朋友分享的 6 到 8 位邀请码。</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={joinAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-code">邀请码</Label>
              <Input className="uppercase tracking-[0.25em]" id="invite-code" maxLength={8} name="inviteCode" placeholder="K8F3X2" required />
            </div>
            <Message state={joinState} />
            <Button className="w-full" disabled={joining} type="submit" variant="outline">
              {joining ? <LoaderCircle className="animate-spin" /> : <TicketCheck />} 加入小组
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
