import type { AppUser, Priority, TaskStatus } from "@/lib/handover-types";

const selectClass =
  "h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-[#0875D1]";

export function TaskFilters({
  users,
  keyword,
  assignee,
  status,
  priority,
  sort,
}: {
  users: AppUser[];
  keyword: string;
  assignee: string;
  status: string;
  priority: string;
  sort: string;
}) {
  return (
    <form
      action="/tasks"
      method="get"
      className="grid gap-3 rounded-xl border border-slate-200 bg-[#F5F7FA] p-4 md:grid-cols-2 xl:grid-cols-6"
    >
      <label className="grid gap-1 text-xs font-medium text-slate-600 xl:col-span-2">
        キーワード
        <input
          name="q"
          defaultValue={keyword}
          placeholder="タイトルで検索"
          className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-[#0875D1]"
        />
      </label>
      <label className="grid gap-1 text-xs font-medium text-slate-600">
        担当者
        <select name="assignee" defaultValue={assignee} className={selectClass}>
          <option value="">すべて</option>
          {users.map((user) => (
            <option key={user.user_id} value={user.user_id}>
              {user.user_name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-medium text-slate-600">
        ステータス
        <select name="status" defaultValue={status} className={selectClass}>
          <option value="">すべて</option>
          {(["未完了", "完了"] as TaskStatus[]).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-medium text-slate-600">
        優先度
        <select name="priority" defaultValue={priority} className={selectClass}>
          <option value="">すべて</option>
          {(["高", "中", "低"] as Priority[]).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-medium text-slate-600">
        期限
        <select name="sort" defaultValue={sort} className={selectClass}>
          <option value="deadline_asc">期限が近い順</option>
          <option value="deadline_desc">期限が遠い順</option>
        </select>
      </label>
      <div className="flex items-end gap-2 xl:col-span-6">
        <button
          type="submit"
          className="h-10 rounded-md bg-[#0875D1] px-4 text-sm font-medium text-white hover:bg-[#0756A5]"
        >
          絞り込む
        </button>
        <a
          href="/tasks"
          className="inline-flex h-10 items-center rounded-md border border-slate-200 bg-white px-4 text-sm text-slate-700 hover:bg-slate-50"
        >
          条件をクリア
        </a>
      </div>
    </form>
  );
}
