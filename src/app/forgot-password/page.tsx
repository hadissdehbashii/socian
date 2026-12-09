"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";

export default function ForgotPage() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await api<{ message: string; resetToken?: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: String(form.get("email") || "") }),
      });
      setMessage(res.message);
      if (res.resetToken) {
        router.push(`/reset-password?token=${encodeURIComponent(res.resetToken)}`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Reset password</h1>
      <p className="mt-3 text-muted">
        Enter the email on the account. If it matches a member, you can set a new password next.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm text-muted">
          Email
          <input className="field mt-1" name="email" type="email" required autoComplete="email" />
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {message ? <p className="text-sm text-gilt">{message}</p> : null}
        <button type="submit" disabled={pending} className="rounded-full bg-paper px-5 py-3 text-ink disabled:opacity-60">
          {pending ? "Checking…" : "Request reset"}
        </button>
      </form>
    </div>
  );
}
