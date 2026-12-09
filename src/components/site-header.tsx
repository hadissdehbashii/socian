"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CrystalMark } from "@/components/adventure";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/explore/types", label: "Types" },
  { href: "/people", label: "People" },
  { href: "/assessment", label: "Assessment" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api<{ username: string; displayName: string }>("/me"),
    retry: false,
  });

  return (
    <header
      className="sticky top-0 z-40 border-b-2 border-[#73352b]/20 bg-ink/85 backdrop-blur-md"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 text-lg font-extrabold tracking-tight text-paper">
          <CrystalMark className="h-7 w-7 shrink-0" />
          Socion
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "transition-colors hover:text-paper",
                pathname === l.href || pathname.startsWith(`${l.href}/`) ? "text-paper" : "",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3 text-sm">
          {me.data ? (
            <Link href="/me" className="truncate text-ice hover:text-paper">
              {me.data.displayName}
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-muted hover:text-paper">
                Sign in
              </Link>
              <Link href="/register" className="btn btn-primary px-3 py-1 text-sm">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
      <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-2 px-4 pb-3 text-xs text-muted md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={pathname.startsWith(l.href) ? "text-paper" : "hover:text-paper"}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
