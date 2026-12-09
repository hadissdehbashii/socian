"use client";

import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { fetchMe } from "@/lib/me";

const LEVELS = ["public", "connections", "private"] as const;
const FIELDS = ["type", "bio", "interests", "languages"] as const;

export default function PrivacyPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  const [error, setError] = useState<string | null>(null);

  if (me.isError) {
    router.replace("/login?next=/me/privacy");
    return null;
  }
  if (!me.data) return <p className="px-4 py-16 text-muted">Loading…</p>;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await api("/me/privacy", {
        method: "PATCH",
        body: JSON.stringify({
          type: form.get("type"),
          bio: form.get("bio"),
          interests: form.get("interests"),
          languages: form.get("languages"),
        }),
      });
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.push("/me");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save privacy.");
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-serif text-3xl text-paper">Privacy</h1>
      <p className="mt-3 text-sm text-muted">
        Assessment answers stay private. “Connections” behaves like public until follows exist.
        Directory browsing is the point of this release, so type defaults to public.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {FIELDS.map((field) => (
          <label key={field} className="block text-sm text-muted">
            {field}
            <select className="field mt-1" name={field} defaultValue={me.data?.privacy?.[field] ?? "public"}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        ))}
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" className="rounded-full bg-paper px-5 py-3 text-ink">
          Save privacy
        </button>
      </form>
    </div>
  );
}
