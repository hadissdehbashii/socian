import type { Metadata } from "next";
import Link from "next/link";
import { MODEL_A_POSITIONS } from "@socion/domain";
import { ModelADiagram } from "@/components/model-a";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Model A" };

export default function ModelAPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gilt">Classical theory</p>
      <h1 className="mt-2 font-serif text-4xl text-paper">Model A</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Augusta placed eight information elements into eight functional roles. A type of information
        metabolism is one legal placement of those roles — not a list of adjectives.
      </p>
      <div className="mt-10">
        <ModelADiagram type="LII" />
      </div>
      <ol className="mt-12 grid gap-6 sm:grid-cols-2">
        {MODEL_A_POSITIONS.map((p) => (
          <li key={p.index} className="border-t border-white/10 pt-4">
            <p className="font-serif text-xl text-paper">
              {p.index}. {p.name}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              {p.block} · {p.strong ? "strong" : "weak"} · {p.valued ? "valued" : "unvalued"} ·{" "}
              {p.conscious ? "mental (conscious)" : "vital (less verbal)"}
            </p>
          </li>
        ))}
      </ol>
      <div className="prose prose-invert mt-12 max-w-2xl text-muted">
        <p>
          Strength is not the same as valuation. The Ignoring function is strong and unvalued: you
          can produce that information, you just do not treat it as the point. The Suggestive
          function is valued and weak: you notice when someone else supplies it.
        </p>
        <p>
          The 2×4 drawing is inert | contact, not a left-to-right numbering. Position 4 (Vulnerable)
          sits under 1 visually; position 3 (Role) sits under 2. If you read the grid as 1–2–3–4
          across the top, you are looking at a different diagram.
        </p>
        <p>
          Super-Id (5 and 6) is especially easy to mis-self-report. Wanting comfort or loyalty is
          not the same as producing Si or Fi as ego. Our assessment weights those positions lightly
          for that reason.
        </p>
        <p>
          Next: the <Link href="/explore/elements">eight elements</Link> that occupy these seats,
          or a worked example on any <Link href="/explore/types">type page</Link>.
        </p>
      </div>
      <Disclaimer />
    </div>
  );
}
