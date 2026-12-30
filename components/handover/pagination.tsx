import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="ページ送り">
      <PageLink page={page - 1} disabled={page <= 1}>
        前へ
      </PageLink>
      {pages.map((number) => (
        <PageLink key={number} page={number} current={number === page}>
          {number}
        </PageLink>
      ))}
      <PageLink page={page + 1} disabled={page >= totalPages}>
        次へ
      </PageLink>
    </nav>
  );
}

function PageLink({
  page,
  disabled,
  current,
  children,
}: {
  page: number;
  disabled?: boolean;
  current?: boolean;
  children: ReactNode;
}) {
  const className = cn(
    "inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm",
    current
      ? "border-[#0875D1] bg-[#0875D1] text-white"
      : "border-slate-200 bg-white text-slate-700 hover:bg-[#E5F3FC]",
    disabled && "pointer-events-none opacity-40",
  );

  if (disabled) {
    return <span className={className}>{children}</span>;
  }

  return (
    <Link href={`/logs?page=${page}`} className={className}>
      {children}
    </Link>
  );
}
