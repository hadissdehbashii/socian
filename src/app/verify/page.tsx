"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, api } from "@/lib/api";

function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();
  const preset = params.get("token") ?? "";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    try {
      await api("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token: String(form.get("token") || "") }),
      });
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.push("/assessment");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not verify that address.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <label className="block text-sm text-muted">
        Verification token
        <input
          className="field mt-1"
          name="token"
          required
          minLength={10}
          defaultValue={preset}
          autoComplete="one-time-code"
        />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60">
        {pending ? "Verifying…" : "Confirm email"}
      </button>
    </form>
  );
}

export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Email verification</h1>
      <p className="mt-4 leading-7 text-muted">
        Accounts cannot sign in until this step is complete. Paste the token from registration, or
        open the link from your inbox.
      </p>
      <Suspense>
        <VerifyForm />
      </Suspense>
      <p className="mt-6 text-sm text-muted">
        Already verified?{" "}
        <Link href="/login" className="text-gilt">
          Sign in
        </Link>
      </p>
    </div>
  );
}
