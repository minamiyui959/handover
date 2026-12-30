import { requireSession } from "@/lib/session";

export default async function SettingsPage() {
  const { name, email } = await requireSession();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#0756A5]">アカウント</p>
        <h1 className="mt-1 text-2xl font-bold">設定</h1>
      </div>
      <section className="max-w-xl rounded-xl border border-slate-200 bg-[#F5F7FA] p-6 shadow-sm">
        <h2 className="text-lg font-bold">ログイン中のユーザー</h2>
        <dl className="mt-4 grid gap-4">
          <div>
            <dt className="text-xs font-medium text-slate-500">ユーザー名</dt>
            <dd className="mt-1 text-sm">{name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">メールアドレス</dt>
            <dd className="mt-1 text-sm">{email || "未設定"}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
