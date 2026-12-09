"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { fetchMe } from "@/lib/me";

type Row = {
  sessionId: string;
  completedAt: string | null;
  topType: string | null;
  displayConfidence: number | null;
};

export default function AssessmentHistoryPage() {
  const router = useRouter();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  const history = useQuery({
    queryKey: ["me", "assessments"],
    queryFn: () => api<Row[]>("/me/assessments"),
    enabled: Boolean(me.data),
  });

  if (me.isError) {
    router.replace("/login?next=/me/assessments");
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-serif text-3xl text-paper">Assessment history</h1>
      <p className="mt-3 text-sm text-muted">
        Retakes are stored beside each other. A confirmed profile type does not change unless you
        say so.
      </p>
      <ul className="mt-8 space-y-4">
        {(history.data ?? []).map((row) => (
          <li key={row.sessionId} className="border-t border-white/10 pt-4">
            <Link href={`/assessment/${row.sessionId}/result`} className="font-serif text-xl text-paper hover:text-gilt">
              {row.topType ?? "Unfinished"} ·{" "}
              {row.displayConfidence != null ? `${Math.round(row.displayConfidence * 100)}%` : ""}
            </Link>
            <p className="text-sm text-muted">
              {row.completedAt ? new Date(row.completedAt).toLocaleString() : "in progress"}
            </p>
          </li>
        ))}
      </ul>
      {history.data?.length === 0 ? (
        <p className="mt-8 text-muted">
          No completed sessions.{" "}
          <Link href="/assessment" className="text-gilt">
            Start one
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
