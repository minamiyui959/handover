import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, CircleDashed, ListTodo } from "lucide-react";
import { StatusBadge } from "@/components/handover/badges";
import { formatDate } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { getTaskCounts, toTask } from "@/lib/tasks";
import type { Task } from "@/lib/handover-types";

export default async function DashboardPage() {
  const { supabase, name } = await requireSession();
  const counts = await getTaskCounts(supabase);
  const { data, error } = await supabase
    .from("tasks")
    .select(
      "task_id, user_id, title, description, deadline, priority, status, created_at, updated_at",
    )
    .order("created_at", { ascending: false })
    .limit(5);

  const recent = ((data ?? []) as Parameters<typeof toTask>[0][]).map(toTask);
  const message = counts.error || error?.message;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0756A5]">ダッシュボード</p>
          <h1 className="mt-1 text-2xl font-bold">ようこそ、{name} さん</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href="/tasks"
            className="inline-flex h-10 items-center rounded-md border border-[#0875D1] bg-white px-4 text-sm font-medium text-[#0756A5] hover:bg-[#E5F3FC]"
          >
            一覧を見る
          </Link>
          <Link
            href="/tasks/new"
            className="inline-flex h-10 items-center rounded-md bg-[#0875D1] px-4 text-sm font-medium text-white hover:bg-[#0756A5]"
          >
            新規登録
          </Link>
        </div>
      </div>

      {message && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          データを取得できませんでした。{message}
        </p>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="総タスク件数" value={counts.total} icon={<ListTodo className="size-5" />} />
        <StatCard label="完了件数" value={counts.done} icon={<CheckCircle2 className="size-5 text-emerald-600" />} />
        <StatCard label="未完了件数" value={counts.open} icon={<CircleDashed className="size-5 text-amber-600" />} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-6 shadow-sm">
        <h2 className="text-lg font-bold">直近の引き継ぎ事項</h2>
        {recent.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">引き継ぎ事項はまだありません。</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200">
            {recent.map((task) => (
              <RecentItem key={task.task_id} task={task} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-5 shadow-sm">
      <div className="flex items-center justify-between text-slate-500">
        <p className="text-sm font-medium">{label}</p>
        {icon}
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function RecentItem({ task }: { task: Task }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div>
        <p className="font-medium">{task.title}</p>
        <p className="mt-1 text-sm text-slate-500">期限 {formatDate(task.deadline)}</p>
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={task.status} />
        <Link
          href={`/tasks/${task.task_id}`}
          className="text-sm font-medium text-[#0875D1] hover:underline"
        >
          詳細
        </Link>
      </div>
    </li>
  );
}
