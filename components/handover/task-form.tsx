"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PRIORITIES, STATUSES, type AppUser, type FormState, type Task } from "@/lib/handover-types";
import { createTask, updateTask } from "@/lib/task-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fieldClass =
  "flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[#0875D1]";

export function TaskForm({
  users,
  task,
  cancelHref,
}: {
  users: AppUser[];
  task?: Task;
  cancelHref: string;
}) {
  const action = task ? updateTask.bind(null, task.task_id) : createTask;
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    null,
  );

  return (
    <form action={formAction} className="space-y-5 rounded-xl border border-slate-200 bg-[#F5F7FA] p-6 shadow-sm">
      <div className="grid gap-2">
        <Label htmlFor="title">
          タイトル <span className="text-red-600">*</span>
        </Label>
        <Input
          id="title"
          name="title"
          required
          defaultValue={task?.title}
          placeholder="引き継ぐ作業のタイトル"
          className="bg-white"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">
          詳細内容 <span className="text-red-600">*</span>
        </Label>
        <textarea
          id="description"
          name="description"
          required
          defaultValue={task?.description}
          rows={6}
          placeholder="手順、注意点、関連資料など"
          className="min-h-32 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[#0875D1]"
        />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="user_id">
            担当者 <span className="text-red-600">*</span>
          </Label>
          <select
            id="user_id"
            name="user_id"
            required
            defaultValue={task?.user_id ?? ""}
            className={fieldClass}
          >
            <option value="">選択してください</option>
            {users.map((user) => (
              <option key={user.user_id} value={user.user_id}>
                {user.user_name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="deadline">期限</Label>
          <Input
            id="deadline"
            name="deadline"
            type="date"
            defaultValue={task?.deadline?.slice(0, 10) ?? ""}
            className="bg-white"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="priority">優先度</Label>
          <select
            id="priority"
            name="priority"
            defaultValue={task?.priority ?? "中"}
            className={fieldClass}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="status">ステータス</Label>
          <select
            id="status"
            name="status"
            defaultValue={task?.status ?? "未完了"}
            className={fieldClass}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>
      {users.length === 0 && (
        <p className="text-sm text-amber-700">
          担当者に選べるユーザーがまだありません。public.users にユーザーを登録してください。
        </p>
      )}
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          disabled={pending || users.length === 0}
          className="bg-[#0875D1] text-white hover:bg-[#0756A5]"
        >
          {pending ? "保存中..." : task ? "更新する" : "登録する"}
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href={cancelHref}>キャンセル</Link>
        </Button>
      </div>
    </form>
  );
}
