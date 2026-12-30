export const PRIORITIES = ["高", "中", "低"] as const;
export const STATUSES = ["未完了", "完了"] as const;
export const LOG_ACTIONS = ["登録", "更新", "削除"] as const;

export type Priority = (typeof PRIORITIES)[number];
export type TaskStatus = (typeof STATUSES)[number];
export type LogAction = (typeof LOG_ACTIONS)[number];

export type AppUser = {
  user_id: string;
  user_name: string;
  email: string;
  created_at: string;
};

export type Task = {
  task_id: string;
  user_id: string;
  title: string;
  description: string;
  deadline: string | null;
  priority: Priority;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
};

export type OperationLog = {
  log_id: string;
  user_id: string;
  task_id: string | null;
  task_title: string;
  action: LogAction;
  created_at: string;
};

export type FormState = { error?: string } | null;

export type TaskInput = {
  title: string;
  description: string;
  user_id: string;
  deadline: string | null;
  priority: Priority;
  status: TaskStatus;
};
