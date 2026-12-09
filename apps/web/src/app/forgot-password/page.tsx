"use client";

import { useState } from "react";
import { ApiError, api } from "@/lib/api";

export default function ForgotPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      const res = await api<{ message: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: String(form.get("email") || "") }),
      });
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit.");
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Reset password</h1>
      <p className="mt-3 text-muted">
        Local and demo environments do not send mail. If SMTP is configured later, a reset link
        would go here.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm text-muted">
          Email
          <input className="field mt-1" name="email" type="email" required />
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {message ? <p className="text-sm text-gilt">{message}</p> : null}
        <button type="submit" className="rounded-full bg-paper px-5 py-3 text-ink">
          Request reset
        </button>
      </form>
    </div>
  );
}
