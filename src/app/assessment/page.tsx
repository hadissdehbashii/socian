"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ApiError, api } from "@/lib/api";
import { fetchMe } from "@/lib/me";

export default function AssessmentGate() {
  const router = useRouter();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function start() {
    setPending(true);
    setError(null);
    try {
      const session = await api<{ sessionId: string; status: string }>("/assessments", {
        method: "POST",
      });
      if (session.status === "completed") {
        router.push(`/assessment/${session.sessionId}/result`);
      } else {
        router.push(`/assessment/${session.sessionId}`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start.");
    } finally {
      setPending(false);
    }
  }

  if (me.isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <p className="text-muted">Checking your session…</p>
      </div>
    );
  }

  if (me.error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-serif text-4xl text-paper">A careful typing, not a costume</h1>
        <p className="mt-4 leading-7 text-muted">
          Twenty-odd situational items. Hidden IM-element scoring. Adaptive follow-ups when two
          types are still fighting. Results arrive with alternatives, a confidence cap, and the
          evidence that moved them.
        </p>
        <p className="mt-4 text-sm text-muted">
          You need an account, and you must be 18 or older. Type is a hypothesis you can change.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/register" className="rounded-full bg-paper px-5 py-3 text-ink">
            Create an account
          </Link>
          <Link href="/login?next=/assessment" className="rounded-full border border-white/20 px-5 py-3">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Assessment</h1>
      <p className="mt-4 leading-7 text-muted">
        Answer from how you actually attend to a situation, not from a type you already like. There
        are no Ne/Fe labels on the options. A full pass is about twenty items; we stop early if the
        ranking is already stable, and we never display certainty.
      </p>
      {me.data?.typeCode ? (
        <p className="mt-4 text-sm text-gilt">
          Your profile currently shows {me.data.typeCode} ({me.data.typeSource}). A new result will
          not silently overwrite a confirmed type.
        </p>
      ) : null}
      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      <button
        type="button"
        onClick={start}
        disabled={pending}
        className="mt-8 rounded-full bg-paper px-6 py-3 text-ink hover:bg-paper-2 disabled:opacity-60"
      >
        {pending ? "Opening session…" : "Begin or resume"}
      </button>
    </div>
  );
}
