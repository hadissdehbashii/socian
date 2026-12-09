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
    const token = String(form.get("token") || "");
    try {
      await api("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify(token ? { token } : {}),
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
      {preset ? (
        <input type="hidden" name="token" defaultValue={preset} />
      ) : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60">
        {pending ? "Verifying…" : "Confirm this browser"}
      </button>
    </form>
  );
}

export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Email verification</h1>
      <p className="mt-4 leading-7 text-muted">
        Finish creating the account in this same browser, or open the confirmation link from your
        inbox if mail is configured.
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
