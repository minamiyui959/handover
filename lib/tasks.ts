import type { SupabaseClient } from "@supabase/supabase-js";
import {
  LOG_ACTIONS,
  PRIORITIES,
  STATUSES,
  type AppUser,
  type LogAction,
  type OperationLog,
  type Priority,
  type Task,
  type TaskStatus,
} from "@/lib/handover-types";
import { toUser } from "@/lib/session";

type TaskRow = {
  task_id: string | number;
  user_id: string | number;
  title: string;
  description: string | null;
  deadline: string | null;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
};

type LogRow = {
  log_id: string | number;
  user_id: string | number;
  task_id: string | number | null;
  task_title: string;
  action: string;
  created_at: string;
};

function asPriority(value: string): Priority {
  return PRIORITIES.includes(value as Priority) ? (value as Priority) : "中";
}

function asStatus(value: string): TaskStatus {
  return STATUSES.includes(value as TaskStatus) ? (value as TaskStatus) : "未完了";
}

function asAction(value: string): LogAction {
  return LOG_ACTIONS.includes(value as LogAction) ? (value as LogAction) : "更新";
}

export function toTask(row: TaskRow): Task {
  return {
    task_id: String(row.task_id),
    user_id: String(row.user_id),
    title: row.title,
    description: row.description ?? "",
    deadline: row.deadline,
    priority: asPriority(row.priority),
    status: asStatus(row.status),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function toLog(row: LogRow): OperationLog {
  return {
    log_id: String(row.log_id),
    user_id: String(row.user_id),
    task_id: row.task_id == null ? null : String(row.task_id),
    task_title: row.task_title,
    action: asAction(row.action),
    created_at: row.created_at,
  };
}

export async function listUsers(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("users")
    .select("user_id, user_name, email, created_at")
    .order("user_name", { ascending: true });

  return {
    users: ((data ?? []) as Parameters<typeof toUser>[0][]).map(toUser),
    error: error?.message,
  };
}

export async function getTaskCounts(supabase: SupabaseClient) {
  const [all, done, open] = await Promise.all([
    supabase.from("tasks").select("*", { count: "exact", head: true }),
    supabase
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .eq("status", "完了"),
    supabase
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .eq("status", "未完了"),
  ]);
  const error = all.error || done.error || open.error;
  return {
    total: all.count ?? 0,
    done: done.count ?? 0,
    open: open.count ?? 0,
    error: error?.message,
  };
}

export async function getTask(supabase: SupabaseClient, taskId: string) {
  const { data, error } = await supabase
    .from("tasks")
    .select(
      "task_id, user_id, title, description, deadline, priority, status, created_at, updated_at",
    )
    .eq("task_id", taskId)
    .maybeSingle();

  return {
    task: data ? toTask(data as TaskRow) : null,
    error: error?.message,
  };
}

export function userName(users: AppUser[], userId: string) {
  return users.find((user) => user.user_id === userId)?.user_name ?? "不明";
}
