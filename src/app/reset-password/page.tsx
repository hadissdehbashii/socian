"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    try {
      await api("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token: String(form.get("token") || ""),
          password: String(form.get("password") || ""),
        }),
      });
      router.push("/login");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update the password.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="display text-4xl text-paper">Choose a new password</h1>
      <p className="mt-3 text-muted">
        Paste the one-time code from your inbox. It is not included in the page address.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm text-muted">
          Reset code
          <input
            className="field mt-1"
            name="token"
            required
            minLength={10}
            maxLength={128}
            autoComplete="one-time-code"
          />
        </label>
        <label className="block text-sm text-muted">
          New password
          <input
            className="field mt-1"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60">
          {pending ? "Saving…" : "Set new password"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="text-gilt">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
