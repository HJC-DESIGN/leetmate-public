import type { Metadata } from "next";
import { GoalForm } from "@/components/settings/goal-form";
import { ProfileForm } from "@/components/settings/profile-form";
import { getBusinessDate } from "@/lib/date";
import { requireUser } from "@/lib/session";
import { getDailyGoal } from "@/services/goal.service";
import { getUserGroup } from "@/services/group.service";

export const metadata: Metadata = { title: "设置" };

export default async function SettingsPage() {
  const user = await requireUser();
  const membership = await getUserGroup(user.id);
  const goal = membership ? await getDailyGoal(user.id, getBusinessDate(membership.group.timezone)) : 2;
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8"><p className="text-sm font-medium text-primary">Settings</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">个人设置</h1><div className="mt-8 grid gap-5"><section className="rounded-3xl border bg-card p-6"><h2 className="mb-1 font-semibold">个人资料</h2><p className="mb-5 text-sm text-muted-foreground">登录邮箱：{user.email}</p><ProfileForm avatar={user.avatar} username={user.username} /></section><section className="rounded-3xl border bg-card p-6"><h2 className="mb-1 font-semibold">学习目标</h2><p className="mb-5 text-sm text-muted-foreground">为自己设置合适的每日节奏。</p>{membership ? <GoalForm currentGoal={goal} /> : <p className="text-sm text-muted-foreground">加入小组后可以设置每日目标。</p>}</section></div></main>
  );
}
