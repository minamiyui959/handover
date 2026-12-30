import Link from "next/link";

export default function TaskNotFound() {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-8">
      <h1 className="text-xl font-bold">引き継ぎ事項が見つかりません</h1>
      <Link href="/tasks" className="mt-4 inline-block text-sm font-medium text-[#0875D1] hover:underline">
        一覧に戻る
      </Link>
    </div>
  );
}
