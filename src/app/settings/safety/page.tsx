"use client";

import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { fetchMe } from "@/lib/me";

type BlockRow = { username: string; displayName: string };

export default function SafetyPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  const blocks = useQuery({
    queryKey: ["blocks"],
    queryFn: () => api<BlockRow[]>("/blocks"),
    enabled: Boolean(me.data),
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (me.isError) {
    router.replace("/login?next=/settings/safety");
    return null;
  }

  async function unblock(username: string) {
    await api(`/blocks/${username}`, { method: "DELETE" });
    await qc.invalidateQueries({ queryKey: ["blocks"] });
  }

  async function exportData() {
    const data = await api<unknown>("/me/export", { method: "POST" });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "socion-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Export downloaded.");
  }

  async function destroy() {
    if (!confirm("Delete this account? The profile will be anonymized.")) return;
    try {
      await api("/me", { method: "DELETE" });
      await api("/auth/logout", { method: "POST" });
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete.");
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-serif text-3xl text-paper">Safety and data</h1>
      <section className="mt-8">
        <h2 className="font-serif text-xl text-paper">Blocked members</h2>
        <ul className="mt-3 space-y-2">
          {(blocks.data ?? []).map((b) => (
            <li key={b.username} className="flex items-center justify-between text-sm">
              <span>
                {b.displayName} @{b.username}
              </span>
              <button type="button" className="text-gilt" onClick={() => void unblock(b.username)}>
                Unblock
              </button>
            </li>
          ))}
        </ul>
        {blocks.data?.length === 0 ? <p className="mt-2 text-sm text-muted">No blocks.</p> : null}
      </section>
      <section className="mt-10 space-y-3">
        <button type="button" onClick={() => void exportData()} className="rounded-full border border-white/20 px-4 py-2 text-sm">
          Export my data
        </button>
        <button type="button" onClick={() => void destroy()} className="block text-sm text-danger">
          Delete account
        </button>
      </section>
      {message ? <p className="mt-4 text-sm text-gilt">{message}</p> : null}
      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
    </div>
  );
}
