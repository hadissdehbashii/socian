"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, api } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [attested, setAttested] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!attested) {
      setError("You must confirm you are 18 or older.");
      return;
    }
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    try {
      const created = await api<{ needsEmailVerification?: boolean; verificationToken?: string }>(
        "/auth/register",
        {
          method: "POST",
          body: JSON.stringify({
            email: String(form.get("email") || ""),
            password: String(form.get("password") || ""),
            username: String(form.get("username") || ""),
            displayName: String(form.get("displayName") || ""),
            dateOfBirth: String(form.get("dateOfBirth") || ""),
          }),
        },
      );
      await qc.invalidateQueries({ queryKey: ["me"] });
      if (created.needsEmailVerification) {
        const token = created.verificationToken
          ? `?token=${encodeURIComponent(created.verificationToken)}`
          : "";
        router.push(`/verify${token}`);
      } else {
        router.push("/assessment");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create the account.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-4xl text-paper">Join Socion</h1>
      <p className="mt-3 text-muted">
        Accounts are for adults. We ask for a date of birth and reject anyone under 18 — dating is
        on the long-term map, so the floor is 18 from day one.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm text-muted">
          Display name
          <input className="field mt-1" name="displayName" required minLength={1} maxLength={80} />
        </label>
        <label className="block text-sm text-muted">
          Username
          <input className="field mt-1" name="username" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_]+" />
        </label>
        <label className="block text-sm text-muted">
          Email
          <input className="field mt-1" name="email" type="email" required autoComplete="email" />
        </label>
        <label className="block text-sm text-muted">
          Password
          <input className="field mt-1" name="password" type="password" required minLength={8} autoComplete="new-password" />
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
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary w-full disabled:opacity-60"
        >
          {pending ? "Creating…" : "Create account and start assessment"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already a member?{" "}
        <Link href="/login" className="text-gilt">
          Sign in
        </Link>
      </p>
    </div>
  );
}
