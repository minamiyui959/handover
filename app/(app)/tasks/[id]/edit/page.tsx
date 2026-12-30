import { notFound } from "next/navigation";
import { TaskForm } from "@/components/handover/task-form";
import { requireSession } from "@/lib/session";
import { getTask, listUsers } from "@/lib/tasks";

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireSession();
  const [{ task, error }, { users, error: usersError }] = await Promise.all([
    getTask(supabase, id),
    listUsers(supabase),
  ]);

  if (!error && !task) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#0756A5]">引き継ぎ事項</p>
        <h1 className="mt-1 text-2xl font-bold">編集</h1>
      </div>
      {(error || usersError) && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          データを取得できませんでした。{error || usersError}
        </p>
      )}
      {task && (
        <TaskForm users={users} task={task} cancelHref={`/tasks/${task.task_id}`} />
      )}
    </div>
  );
}
