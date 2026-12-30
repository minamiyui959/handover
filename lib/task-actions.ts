"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  PRIORITIES,
  STATUSES,
  type FormState,
  type Priority,
  type TaskInput,
  type TaskStatus,
} from "@/lib/handover-types";
import { requireSession } from "@/lib/session";

function readTaskInput(formData: FormData): { data?: TaskInput; error?: string } {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const userId = String(formData.get("user_id") ?? "").trim();
  const deadline = String(formData.get("deadline") ?? "").trim();
  const priority = String(formData.get("priority") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!title) return { error: "タイトルを入力してください" };
  if (!description) return { error: "詳細内容を入力してください" };
  if (!userId) return { error: "担当者を選択してください" };
  if (!PRIORITIES.includes(priority as Priority)) {
    return { error: "優先度を選択してください" };
  }
  if (!STATUSES.includes(status as TaskStatus)) {
    return { error: "ステータスを選択してください" };
  }

  return {
    data: {
      title,
      description,
      user_id: userId,
      deadline: deadline || null,
      priority: priority as Priority,
      status: status as TaskStatus,
    },
  };
}

function refreshTaskPaths(taskId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/tasks");
  revalidatePath("/logs");
  if (taskId) {
    revalidatePath(`/tasks/${taskId}`);
    revalidatePath(`/tasks/${taskId}/edit`);
  }
}

export async function createTask(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = readTaskInput(formData);
  if (!parsed.data) return { error: parsed.error };

  const { supabase, actorId } = await requireSession();
  const { data, error } = await supabase
    .from("tasks")
    .insert(parsed.data)
    .select("task_id, title")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "登録に失敗しました" };
  }

  const { error: logError } = await supabase.from("logs").insert({
    user_id: actorId,
    task_id: data.task_id,
    task_title: data.title,
    action: "登録",
  });

  if (logError) {
    await supabase.from("tasks").delete().eq("task_id", data.task_id);
    return {
      error: `操作ログを記録できなかったため、登録を取り消しました。${logError.message}`,
    };
  }

  refreshTaskPaths(String(data.task_id));
  redirect("/dashboard");
}

export async function updateTask(
  taskId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = readTaskInput(formData);
  if (!parsed.data) return { error: parsed.error };

  const { supabase, actorId } = await requireSession();
  const { data, error } = await supabase
    .from("tasks")
    .update({
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .eq("task_id", taskId)
    .select("task_id, title")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "更新に失敗しました" };
  }

  const { error: logError } = await supabase.from("logs").insert({
    user_id: actorId,
    task_id: data.task_id,
    task_title: data.title,
    action: "更新",
  });

  if (logError) {
    return {
      error: `内容は更新されましたが、操作ログの記録に失敗しました。${logError.message}`,
    };
  }

  refreshTaskPaths(taskId);
  redirect(`/tasks/${taskId}`);
}

export async function deleteTask(taskId: string): Promise<FormState> {
  const { supabase, actorId } = await requireSession();
  const { data: task, error } = await supabase
    .from("tasks")
    .select("task_id, title")
    .eq("task_id", taskId)
    .maybeSingle();

  if (error || !task) {
    return { error: error?.message ?? "削除する引き継ぎ事項が見つかりません" };
  }

  const { data: log, error: logError } = await supabase
    .from("logs")
    .insert({
      user_id: actorId,
      task_id: task.task_id,
      task_title: task.title,
      action: "削除",
    })
    .select("log_id")
    .single();

  if (logError) {
    return { error: `操作ログを記録できなかったため、削除を中止しました。${logError.message}` };
  }

  const { error: deleteError } = await supabase
    .from("tasks")
    .delete()
    .eq("task_id", taskId);

  if (deleteError) {
    if (log?.log_id) {
      await supabase.from("logs").delete().eq("log_id", log.log_id);
    }
    return { error: deleteError.message };
  }

  refreshTaskPaths(taskId);
  redirect("/tasks");
}
