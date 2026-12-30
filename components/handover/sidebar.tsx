"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Plus,
  ScrollText,
  Settings,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const items = [
  {
    href: "/dashboard",
    label: "ダッシュボード",
    icon: LayoutDashboard,
    active: (path: string) => path === "/dashboard",
  },
  {
    href: "/tasks",
    label: "引き継ぎ一覧",
    icon: ClipboardList,
    active: (path: string) =>
      path === "/tasks" ||
      (path.startsWith("/tasks/") && !path.startsWith("/tasks/new")),
  },
  {
    href: "/tasks/new",
    label: "新規登録",
    icon: Plus,
    active: (path: string) => path.startsWith("/tasks/new"),
  },
  {
    href: "/logs",
    label: "操作ログ",
    icon: ScrollText,
    active: (path: string) => path.startsWith("/logs"),
  },
  {
    href: "/settings",
    label: "設定",
    icon: Settings,
    active: (path: string) => path.startsWith("/settings"),
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#0756A5] text-white">
      <div className="border-b border-white/15 px-5 py-6">
        <p className="text-xs font-medium tracking-wide text-white/70">
          Business Handover
        </p>
        <h1 className="mt-1 text-lg font-bold">業務引き継ぎ</h1>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {items.map((item) => {
          const Icon = item.icon;
          const selected = item.active(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10",
                selected && "bg-[#0875D1] hover:bg-[#0875D1]",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/15 p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10"
        >
          <LogOut className="size-4" />
          ログアウト
        </button>
      </div>
    </aside>
  );
}
