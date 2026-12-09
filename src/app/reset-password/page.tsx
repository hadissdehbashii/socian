"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ApiError, api } from "@/lib/api";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const preset = params.get("token") ?? "";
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
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <label className="block text-sm text-muted">
        Reset token
        <input
          className="field mt-1"
          name="token"
          required
          minLength={10}
          defaultValue={preset}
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
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Choose a new password</h1>
      <p className="mt-3 text-muted">Open the reset link from your inbox, then choose a new password.</p>
      <Suspense>
        <ResetForm />
      </Suspense>
      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="text-gilt">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
