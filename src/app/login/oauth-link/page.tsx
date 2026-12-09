"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, api } from "@/lib/api";

type Pending = {
  pending: boolean;
  kind?: "register" | "link";
  email?: string;
  provider?: string;
};

export default function OAuthLinkPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const pending = useQuery({
    queryKey: ["oauth-pending"],
    queryFn: () => api<Pending>("/auth/oauth/pending"),
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pending.isSuccess) return;
    if (!pending.data.pending) {
      router.replace("/login?error=oauth_failed");
      return;
    }
    if (pending.data.kind === "register") {
      router.replace("/register/oauth");
    }
  }, [pending.isSuccess, pending.data, router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const linked = await api<{ next?: string }>("/auth/oauth/link", {
        method: "POST",
        body: JSON.stringify({ password: String(form.get("password") || "") }),
      });
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.push(linked.next || "/me");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not link that sign-in.");
    } finally {
      setBusy(false);
    }
  }

  const data = pending.data;
  if (pending.isLoading || !data?.pending || data.kind !== "link") {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <p className="text-muted">Checking that sign-in…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="display text-4xl text-paper">Confirm this account</h1>
      <p className="mt-3 text-muted">
        {data.provider === "github" ? "GitHub" : "Google"} matches {data.email}, which already has a
        Socion password. Enter that password to connect them. We will not sign you in from the
        provider alone.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm text-muted">
          Password
          <input
            className="field mt-1"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
          {busy ? "Linking…" : "Link and sign in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="text-gilt">
          Use email instead
        </Link>
      </p>
    </div>
  );
}
