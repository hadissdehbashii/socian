"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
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

function navIsActive(href: string, pathname: string) {
  if (href === "/explore/types") {
    return pathname === href || pathname.startsWith("/explore/types/");
  }
  if (href === "/explore") {
    return pathname === "/explore" || (pathname.startsWith("/explore/") && !pathname.startsWith("/explore/types"));
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative text-sm transition-colors duration-150 ease-out",
        active ? "text-paper" : "text-muted hover:text-paper",
      )}
    >
      {label}
      {active ? (
        <ViewTransition name="nav-indicator" share="tab-underline">
          <span className="nav-underline" aria-hidden />
        </ViewTransition>
      ) : null}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api<{ username: string; displayName: string }>("/me"),
    retry: false,
  });

  return (
    <header
      className="site-chrome sticky top-0 z-40 bg-[rgba(243,222,178,0.78)] backdrop-blur-xl backdrop-saturate-150"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 text-lg font-semibold tracking-tight text-paper">
          <CrystalMark className="h-7 w-7 shrink-0" />
          Socion
        </Link>
        <nav className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-2 md:order-none md:w-auto">
          {links.map((l) => (
            <NavLink
              key={l.href}
              href={l.href}
              label={l.label}
              active={navIsActive(l.href, pathname)}
            />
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
    </header>
  );
}
