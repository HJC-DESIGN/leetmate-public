"use client";

import { useActionState } from "react";
import { LoaderCircle, UserPlus } from "lucide-react";
import { joinGroupAction, type GroupActionState } from "@/app/(app)/group/actions";
import { Button } from "@/components/ui/button";

export function JoinCard({ inviteCode }: { inviteCode: string }) {
  const [state, action, pending] = useActionState(joinGroupAction, {} as GroupActionState);
  return (
    <form action={action}>
      <input name="inviteCode" type="hidden" value={inviteCode} />
      {state.message && <p className="mb-3 text-sm text-destructive">{state.message}</p>}
      <Button className="h-11 w-full" disabled={pending} type="submit">
        {pending ? <LoaderCircle className="animate-spin" /> : <UserPlus />} 接受邀请并加入
      </Button>
    </form>
  );
}
