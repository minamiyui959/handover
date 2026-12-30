import type { Priority, TaskStatus } from "@/lib/handover-types";
import { cn } from "@/lib/utils";

const statusClass: Record<TaskStatus, string> = {
  未完了: "bg-amber-100 text-amber-800",
  完了: "bg-emerald-100 text-emerald-800",
};

const priorityClass: Record<Priority, string> = {
  高: "bg-red-100 text-red-700",
  中: "bg-orange-100 text-orange-700",
  低: "bg-blue-100 text-blue-700",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        statusClass[status],
      )}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        priorityClass[priority],
      )}
    >
      {priority}
    </span>
  );
}
