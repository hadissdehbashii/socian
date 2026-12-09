"use client";

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";

type Question = {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
};

type View = {
  sessionId: string;
  status: string;
  asked: number;
  question: Question | null;
  done: boolean;
  preview: { topType: string; displayConfidence: number } | null;
};

export default function AssessmentSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const router = useRouter();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const started = useRef(Date.now());

  async function load() {
    try {
      const data = await api<View>(`/assessments/${sessionId}`);
      setView(data);
      started.current = Date.now();
      if (data.status === "completed") {
        router.replace(`/assessment/${sessionId}/result`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load the session.");
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  async function answer(optionId: string) {
    if (!view?.question || busy) return;
    setBusy(true);
    setError(null);
    try {
      const next = await api<View>(`/assessments/${sessionId}/answers`, {
        method: "POST",
        body: JSON.stringify({
          questionId: view.question.id,
          optionId,
          latencyMs: Date.now() - started.current,
        }),
      });
      setView(next);
      started.current = Date.now();
      if (next.status === "completed") {
        router.push(`/assessment/${sessionId}/result`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save that answer.");
    } finally {
      setBusy(false);
    }
  }

  async function complete() {
    setBusy(true);
    try {
      await api(`/assessments/${sessionId}/complete`, { method: "POST" });
      router.push(`/assessment/${sessionId}/result`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Need a few more answers before finishing.");
    } finally {
      setBusy(false);
    }
  }

  if (error && !view) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <p className="text-danger">{error}</p>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <p className="text-muted">Loading the next situation…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-sm font-semibold text-gilt">
        Item {view.asked + (view.question ? 1 : 0)} · situational
      </p>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-paper/10">
        <div
          className="h-full origin-left bg-gilt transition-transform duration-200 ease-out"
          style={{ transform: `scaleX(${Math.min(1, view.asked / 28)})` }}
        />
      </div>
      {view.question ? (
        <>
          <h1 className="mt-8 font-serif text-3xl leading-snug text-paper">{view.question.prompt}</h1>
          <div className="mt-8 space-y-3">
            {view.question.options.map((o) => (
              <button
                key={o.id}
                type="button"
                className="option-btn"
                disabled={busy}
                onClick={() => void answer(o.id)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="mt-8 text-muted">The engine has enough signal to stop, or the bank is empty.</p>
      )}
      {view.preview ? (
        <p className="mt-8 text-sm text-muted">
          Working hypothesis: {view.preview.topType} · displayed confidence{" "}
          {Math.round(view.preview.displayConfidence * 100)}% (capped). This will keep moving.
        </p>
      ) : (
        <p className="mt-8 text-sm text-muted">Early items stay unlabeled on purpose.</p>
      )}
      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      {view.asked >= 8 ? (
        <button
          type="button"
          onClick={() => void complete()}
          disabled={busy}
          className="mt-8 text-sm text-gilt underline-offset-4 hover:underline"
        >
          Finish with what you have
        </button>
      ) : null}
    </div>
  );
}
