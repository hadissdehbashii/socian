"use client";

import { TIM_CODES, TIMS, relationOf, type TimCode } from "@socion/domain";
import { useRouter } from "next/navigation";
import { ModelADiagram } from "@/components/model-a";

export function CompareForm({ a, b }: { a: TimCode; b: TimCode }) {
  const router = useRouter();
  const rel = relationOf(a, b);

  function set(which: "a" | "b", value: string) {
    const nextA = which === "a" ? value : a.toLowerCase();
    const nextB = which === "b" ? value : b.toLowerCase();
    router.replace(`/explore/compare?a=${nextA}&b=${nextB}`);
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["a", "b"] as const).map((which) => {
          const value = which === "a" ? a : b;
          return (
            <label key={which} className="text-sm text-muted">
              Type {which.toUpperCase()}
              <select
                className="field mt-2"
                value={value}
                onChange={(e) => set(which, e.target.value.toLowerCase())}
              >
                {TIM_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code} · {TIMS[code].western} · {TIMS[code].name}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
      </div>
      <div className="mt-8 border border-gilt/30 bg-ink-2 p-5">
        <p className="text-xs uppercase tracking-wider text-gilt">{rel.name}</p>
        <p className="mt-2 font-serif text-2xl text-paper">
          {a} toward {b}
        </p>
        <p className="mt-3 leading-7 text-muted">{rel.summary}</p>
        <p className="mt-2 text-sm text-muted">{rel.modelA}</p>
        <p className="mt-2 text-sm text-muted">
          Ease: {rel.ease} Friction: {rel.friction}
        </p>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-serif text-xl text-paper">{a}</h2>
          <ModelADiagram type={a} />
        </div>
        <div>
          <h2 className="mb-3 font-serif text-xl text-paper">{b}</h2>
          <ModelADiagram type={b} />
        </div>
      </div>
    </div>
  );
}
