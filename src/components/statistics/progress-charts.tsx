"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Datum = { label: string; date: string; [memberName: string]: string | number };

const colors = ["#6366F1", "#F59E0B"];

export function ProgressCharts({ weekly, monthly, members }: { weekly: Datum[]; monthly: Datum[]; members: Array<{ key: string; name: string }> }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-3xl border bg-card p-5 shadow-sm"><div className="mb-5"><h2 className="font-semibold">本周对刷</h2><p className="mt-1 text-sm text-muted-foreground">并列展示每天完成数，强调共同节奏。</p></div><div className="h-72"><ResponsiveContainer height="100%" width="100%"><BarChart data={weekly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" fontSize={12} tickLine={false} /><YAxis allowDecimals={false} fontSize={12} tickLine={false} width={28} /><Tooltip /><Legend />{members.map((member, index) => <Bar dataKey={member.key} fill={colors[index]} key={member.key} name={member.name} radius={[6, 6, 0, 0]} />)}</BarChart></ResponsiveContainer></div></section>
      <section className="rounded-3xl border bg-card p-5 shadow-sm"><div className="mb-5"><h2 className="font-semibold">近 30 天趋势</h2><p className="mt-1 text-sm text-muted-foreground">观察长期坚持，而不是比较输赢。</p></div><div className="h-72"><ResponsiveContainer height="100%" width="100%"><LineChart data={monthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" fontSize={11} interval={5} tickLine={false} /><YAxis allowDecimals={false} fontSize={12} tickLine={false} width={28} /><Tooltip /><Legend />{members.map((member, index) => <Line dataKey={member.key} dot={false} key={member.key} name={member.name} stroke={colors[index]} strokeWidth={2.5} type="monotone" />)}</LineChart></ResponsiveContainer></div></section>
    </div>
  );
}
