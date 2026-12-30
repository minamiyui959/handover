import { Pagination } from "@/components/handover/pagination";
import { formatDateTime } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { listUsers, toLog, userName } from "@/lib/tasks";

const PAGE_SIZE = 10;

export default async function LogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const requested = Number(params.page ?? "1");
  const page = Number.isFinite(requested) && requested > 0 ? Math.floor(requested) : 1;
  const { supabase } = await requireSession();

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const [{ data, error, count }, { users }] = await Promise.all([
    supabase
      .from("logs")
      .select("log_id, user_id, task_id, task_title, action, created_at", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .range(from, to),
    listUsers(supabase),
  ]);

  const logs = ((data ?? []) as Parameters<typeof toLog>[0][]).map(toLog);
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#0756A5]">履歴</p>
        <h1 className="mt-1 text-2xl font-bold">操作ログ</h1>
        <p className="mt-1 text-sm text-slate-600">全 {total} 件</p>
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          データを取得できませんでした。{error.message}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-[#F5F7FA] shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-[#E5F3FC] text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">日時</th>
              <th className="px-4 py-3 font-medium">ユーザー名</th>
              <th className="px-4 py-3 font-medium">操作内容</th>
              <th className="px-4 py-3 font-medium">対象タスク名</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-slate-600">
                  操作ログはまだありません
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.log_id} className="bg-white/60">
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="px-4 py-3">{userName(users, log.user_id)}</td>
                  <td className="px-4 py-3">{log.action}</td>
                  <td className="px-4 py-3">{log.task_title}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} />
    </div>
  );
}
