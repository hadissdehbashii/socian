"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, api } from "@/lib/api";

export default function VerifyPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await api("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({}),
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
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="display text-4xl text-paper">Email verification</h1>
      <p className="mt-4 leading-7 text-muted">
        Finish creating the account in this same browser. Confirmation stays on this device; we do
        not put a verify code in the address bar.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60">
          {pending ? "Verifying…" : "Confirm this browser"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already verified?{" "}
        <Link href="/login" className="text-gilt">
          Sign in
        </Link>
      </p>
    </div>
  );
}
