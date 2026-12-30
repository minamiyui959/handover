import { TaskForm } from "@/components/handover/task-form";
import { requireSession } from "@/lib/session";
import { listUsers } from "@/lib/tasks";

export default async function NewTaskPage() {
  const { supabase } = await requireSession();
  const { users, error } = await listUsers(supabase);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#0756A5]">引き継ぎ事項</p>
        <h1 className="mt-1 text-2xl font-bold">新規登録</h1>
      </div>
      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          担当者一覧を取得できませんでした。{error}
        </p>
      )}
      <TaskForm users={users} cancelHref="/dashboard" />
    </div>
  );
}
