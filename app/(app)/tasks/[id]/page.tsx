import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PriorityBadge, StatusBadge } from "@/components/handover/badges";
import { DeleteTaskButton } from "@/components/handover/delete-task-button";
import { formatDate, formatDateTime } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { getTask, listUsers, userName } from "@/lib/tasks";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireSession();
  const [{ task, error }, { users }] = await Promise.all([
    getTask(supabase, id),
    listUsers(supabase),
  ]);

  if (error) {
    return (
      <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        データを取得できませんでした。{error}
      </p>
    );
  }
  if (!task) notFound();

  const fields = [
    ["タイトル", task.title],
    ["詳細内容", task.description],
    ["担当者", userName(users, task.user_id)],
    ["期限", formatDate(task.deadline)],
    ["登録日時", formatDateTime(task.created_at)],
    ["更新日時", formatDateTime(task.updated_at)],
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0756A5]">引き継ぎ事項</p>
          <h1 className="mt-1 text-2xl font-bold">{task.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/tasks/${task.task_id}/edit`}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[#0875D1] px-4 text-sm font-medium text-white hover:bg-[#0756A5]"
          >
            <Pencil className="size-4" />
            編集
          </Link>
          <DeleteTaskButton taskId={task.task_id} />
          <Link
            href="/tasks"
            className="inline-flex h-9 items-center rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            一覧に戻る
          </Link>
        </div>
      </div>

      <article className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-6 shadow-sm">
        <dl className="grid gap-5">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium text-slate-500">{label}</dt>
              <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-900">
                {value || "未設定"}
              </dd>
            </div>
          ))}
          <div>
            <dt className="text-xs font-medium text-slate-500">優先度</dt>
            <dd className="mt-1">
              <PriorityBadge priority={task.priority} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">ステータス</dt>
            <dd className="mt-1">
              <StatusBadge status={task.status} />
            </dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
