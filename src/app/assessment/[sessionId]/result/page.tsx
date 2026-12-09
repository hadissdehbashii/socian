"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TIMS, dualOf, type TimCode } from "@socion/domain";
import { TypeTalk } from "@/components/type-people";
import { ApiError, api } from "@/lib/api";
import { ModelADiagram } from "@/components/model-a";
import { Disclaimer } from "@/components/disclaimer";

type Result = {
  sessionId: string;
  topType: TimCode;
  alternatives: { type: TimCode; probability: number }[];
  displayConfidence: number;
  elementScores: Record<string, number>;
  dichotomyScores: Record<string, number>;
  evidence: { questionId: string; prompt: string; optionLabel: string; effect: string }[];
  contradictions: string[];
  disclaimer: string;
};

export default function ResultPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params);
  const router = useRouter();
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    api<Result>(`/assessments/${sessionId}/result`)
      .then(setResult)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Result is not ready."));
  }, [sessionId]);

  async function applyType(mode: "assessment" | "self" | "clear") {
    try {
      if (mode === "clear") {
        await api("/me", { method: "PATCH", body: JSON.stringify({ typeCode: null }) });
      } else {
        await api("/me", {
          method: "PATCH",
          body: JSON.stringify({ typeCode: result?.topType, typeSource: "assessment" }),
        });
      }
      setSaved("Profile updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update profile.");
    }
  }

  if (error && !result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-danger">{error}</p>
        <button className="mt-4 text-gilt" onClick={() => router.push("/assessment")}>
          Return to assessment
        </button>
      </div>
    );
  }
  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-muted">Settling the posterior…</p>
      </div>
    );
  }

  const tim = TIMS[result.topType];
  const elements = Object.entries(result.elementScores).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gilt">Working hypothesis</p>
      <h1 className="mt-2 font-serif text-5xl text-paper">
        {tim.code}{" "}
        <span className="text-2xl text-muted">
          {tim.western} · {tim.name}
        </span>
      </h1>
      <div className="mt-8 cave-card">
        <TypeTalk a={tim.code} b={dualOf(tim.code)} />
      </div>
      <p className="mt-4 text-lg text-muted">{tim.summary}</p>
      <p className="mt-3 text-sm text-gilt">
        Displayed confidence {Math.round(result.displayConfidence * 100)}% — capped so we never show
        certainty. Short questionnaires cannot determine type.
      </p>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-paper">Alternatives</h2>
        <ul className="mt-4 space-y-3">
          {result.alternatives.map((alt) => (
            <li key={alt.type} className="flex items-center justify-between border-t border-white/10 pt-3">
              <Link href={`/explore/types/${alt.type.toLowerCase()}`} className="font-serif text-xl text-paper hover:text-gilt">
                {alt.type} · {TIMS[alt.type].western}
              </Link>
              <span className="text-sm text-muted">{Math.round(alt.probability * 100)}%</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10">
        <ModelADiagram type={result.topType} />
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-paper">Element lean</h2>
        <ul className="mt-4 space-y-2">
          {elements.map(([el, score]) => (
            <li key={el} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-3 text-sm">
              <span className="text-paper">{el}</span>
              <div className="h-1.5 bg-white/10">
                <div
                  className="h-full bg-gilt"
                  style={{ width: `${Math.min(100, Math.max(4, ((score + 4) / 8) * 100))}%` }}
                />
              </div>
              <span className="text-muted">{score.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-paper">Evidence that moved this</h2>
        <ul className="mt-4 space-y-4">
          {result.evidence.map((ev) => (
            <li key={ev.questionId} className="border-t border-white/10 pt-3 text-sm text-muted">
              <p className="text-paper">{ev.prompt}</p>
              <p className="mt-1">You chose: {ev.optionLabel}</p>
              <p className="mt-1 text-gilt">{ev.effect}</p>
            </li>
          ))}
        </ul>
      </section>

      {result.contradictions.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl text-paper">Contradictions</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
            {result.contradictions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => void applyType("assessment")}
          className="rounded-full bg-paper px-5 py-3 text-ink"
        >
          Confirm as my type
        </button>
        <Link
          href={`/explore/types/${result.topType.toLowerCase()}`}
          className="rounded-full border border-white/20 px-5 py-3 text-center"
        >
          Read the dossier
        </Link>
        <Link href="/assessment" className="rounded-full border border-white/20 px-5 py-3 text-center">
          Retake
        </Link>
      </section>
      {saved ? <p className="mt-3 text-sm text-gilt">{saved}</p> : null}
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      <p className="mt-6 text-sm text-muted">{result.disclaimer}</p>
      <Disclaimer />
    </div>
  );
}
