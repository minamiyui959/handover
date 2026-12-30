import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/handover/badges";
import { TaskFilters } from "@/components/handover/task-filters";
import { formatDate, formatDateTime } from "@/lib/format";
import { PRIORITIES, STATUSES, type Priority, type TaskStatus } from "@/lib/handover-types";
import { requireSession } from "@/lib/session";
import { listUsers, toTask, userName } from "@/lib/tasks";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const keyword = one(params.q).trim();
  const assignee = one(params.assignee);
  const status = one(params.status);
  const priority = one(params.priority);
  const sort = one(params.sort) === "deadline_desc" ? "deadline_desc" : "deadline_asc";

  const { supabase } = await requireSession();
  const { users, error: usersError } = await listUsers(supabase);

  let query = supabase
    .from("tasks")
    .select(
      "task_id, user_id, title, description, deadline, priority, status, created_at, updated_at",
    );

  if (keyword) {
    query = query.ilike("title", `%${keyword.replace(/[%_]/g, "")}%`);
  }
  if (assignee) query = query.eq("user_id", assignee);
  if (STATUSES.includes(status as TaskStatus)) query = query.eq("status", status);
  if (PRIORITIES.includes(priority as Priority)) {
    query = query.eq("priority", priority);
  }

  const { data, error } = await query.order("deadline", {
    ascending: sort === "deadline_asc",
    nullsFirst: false,
  });

  const tasks = ((data ?? []) as Parameters<typeof toTask>[0][]).map(toTask);
  const message = error?.message || usersError;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0756A5]">引き継ぎ一覧</p>
          <h1 className="mt-1 text-2xl font-bold">検索</h1>
        </div>
        <Link
          href="/tasks/new"
          className="inline-flex h-10 items-center rounded-md bg-[#0875D1] px-4 text-sm font-medium text-white hover:bg-[#0756A5]"
        >
          新規登録
        </Link>
      </div>

      <TaskFilters
        users={users}
        keyword={keyword}
        assignee={assignee}
        status={status}
        priority={priority}
        sort={sort}
      />

      {message && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          データを取得できませんでした。{message}
        </p>
      )}

      {tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-[#F5F7FA] px-6 py-12 text-center text-slate-600">
          該当する引き継ぎ事項がありません
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-[#F5F7FA] shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-[#E5F3FC] text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">タイトル</th>
                <th className="px-4 py-3 font-medium">担当者</th>
                <th className="px-4 py-3 font-medium">期限</th>
                <th className="px-4 py-3 font-medium">優先度</th>
                <th className="px-4 py-3 font-medium">ステータス</th>
                <th className="px-4 py-3 font-medium">登録日時</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {tasks.map((task) => (
                <tr key={task.task_id} className="bg-white/60">
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/tasks/${task.task_id}`}
                      className="text-[#0756A5] hover:underline"
                    >
                      {task.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{userName(users, task.user_id)}</td>
                  <td className="px-4 py-3">{formatDate(task.deadline)}</td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatDateTime(task.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
