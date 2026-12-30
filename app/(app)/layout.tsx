import type { ReactNode } from "react";
import { Sidebar } from "@/components/handover/sidebar";
import { requireSession } from "@/lib/session";

export default async function HandoverLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireSession();

  return (
    <div className="min-h-screen bg-[#E5F3FC] text-slate-900">
      <Sidebar />
      <div className="pl-64">
        <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
