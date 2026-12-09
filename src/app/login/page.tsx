"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, api } from "@/lib/api";
import { SocialAuth } from "@/components/social-auth";

function LoginPanel() {
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const next = params.get("next") || "/me";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    try {
      await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: String(form.get("email") || ""),
          password: String(form.get("password") || ""),
        }),
      });
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <SocialAuth next={next} />
      <p className="mt-6 text-center text-sm text-muted">or use email</p>
    <form onSubmit={onSubmit} className="mt-4 space-y-4">
      <label className="block text-sm text-muted">
        Email
        <input className="field mt-1" name="email" type="email" required autoComplete="email" />
      </label>
      <label className="block text-sm text-muted">
        Password
        <input className="field mt-1" name="password" type="password" required autoComplete="current-password" />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-4xl text-paper">Sign in</h1>
      <p className="mt-3 text-muted">
        New here?{" "}
        <Link href="/register" className="text-gilt">
          Create an account
        </Link>
        . Sample directory members cannot sign in.
      </p>
      <Suspense>
        <LoginPanel />
      </Suspense>
      <p className="mt-6 text-sm">
        <Link href="/forgot-password" className="text-muted hover:text-paper">
          Forgot password
        </Link>
      </p>
    </div>
  );
}
