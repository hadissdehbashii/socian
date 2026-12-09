"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-serif text-xl tracking-tight text-paper">
          Socion
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted sm:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "hover:text-paper",
                pathname === l.href || pathname.startsWith(`${l.href}/`) ? "text-paper" : "",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <nav className="flex gap-3 text-xs text-muted sm:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? "text-paper" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          {me.data ? (
            <Link href="/me" className="text-gilt hover:text-paper">
              {me.data.displayName}
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-muted hover:text-paper">
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-paper px-3 py-1 text-ink hover:bg-paper-2"
              >
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
