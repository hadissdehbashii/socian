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
  displayName?: string;
  username?: string;
  provider?: string;
};

export default function OAuthCompletePage() {
  const router = useRouter();
  const qc = useQueryClient();
  const pending = useQuery({
    queryKey: ["oauth-pending"],
    queryFn: () => api<Pending>("/auth/oauth/pending"),
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attested, setAttested] = useState(false);

  useEffect(() => {
    if (!pending.isSuccess) return;
    if (!pending.data.pending) {
      router.replace("/login?error=oauth_failed");
      return;
    }
    if (pending.data.kind === "link") {
      router.replace("/login/oauth-link");
    }
  }, [pending.isSuccess, pending.data, router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!attested) {
      setError("You must confirm you are 18 or older.");
      return;
    }
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const created = await api<{ next?: string }>("/auth/oauth/complete", {
        method: "POST",
        body: JSON.stringify({
          username: String(form.get("username") || ""),
          displayName: String(form.get("displayName") || ""),
          dateOfBirth: String(form.get("dateOfBirth") || ""),
        }),
      });
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.push(created.next || "/assessment");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not finish creating the account.");
    } finally {
      setBusy(false);
    }
  }

  const data = pending.data;
  if (pending.isLoading || !data?.pending || data.kind === "link") {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <p className="text-muted">Checking that sign-in…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-4xl text-paper">Finish joining</h1>
      <p className="mt-3 text-muted">
        Signed in with {data?.provider === "github" ? "GitHub" : "Google"}
        {data?.email ? ` as ${data.email}` : ""}. Socion is for people 18 and older, so we still need
        a date of birth.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm text-muted">
          Display name
          <input
            className="field mt-1"
            name="displayName"
            required
            minLength={1}
            maxLength={80}
            defaultValue={data?.displayName || ""}
          />
        </label>
        <label className="block text-sm text-muted">
          Username
          <input
            className="field mt-1"
            name="username"
            required
            minLength={3}
            maxLength={32}
            pattern="[A-Za-z0-9_]+"
            defaultValue={data?.username || ""}
          />
        </label>
        <label className="block text-sm text-muted">
          Date of birth
          <input className="field mt-1" name="dateOfBirth" type="date" required />
        </label>
        <label className="flex items-start gap-3 text-sm text-muted">
          <input
            type="checkbox"
            className="mt-1"
            checked={attested}
            onChange={(e) => setAttested(e.target.checked)}
          />
          I confirm I am at least 18 years old. Socion is not for minors.
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
          {busy ? "Saving…" : "Create account and start assessment"}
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
