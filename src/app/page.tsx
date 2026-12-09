import Link from "next/link";
import { ModelADiagram } from "@/components/model-a";

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div>
          <h1 className="font-serif text-4xl leading-tight text-paper sm:text-6xl">
            How you take in the world is not a four-letter costume.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            Socion is a classical Model A workspace: a careful typing engine, a connected
            encyclopedia, and a directory of people who take information metabolism seriously —
            including its limits.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="rounded-full bg-paper px-5 py-3 text-center text-ink hover:bg-paper-2"
            >
              Take the assessment
            </Link>
            <Link
              href="/explore"
              className="rounded-full border border-white/20 px-5 py-3 text-center text-paper hover:border-gilt"
            >
              Read the theory
            </Link>
          </div>
          <p className="mt-6 max-w-xl text-sm text-muted">
            Results come with alternatives, a confidence cap, and the evidence that moved them. Type
            is a hypothesis you can change.
          </p>
        </div>
        <div>
          <p className="mb-3 text-sm text-muted">Interactive Model A · ILE as an example</p>
          <ModelADiagram type="ILE" />
        </div>
      </section>
      <section className="border-t border-white/10 bg-ink-2">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
          {[
            {
              title: "Discover yourself",
              body: "Situational items, hidden IM-element scoring, adaptive follow-ups when two types are still fighting.",
            },
            {
              title: "Discover the map",
              body: "Sixteen type dossiers, eight elements, quadras, and intertype relations written as theory — not dating advice.",
            },
            {
              title: "Discover other people",
              body: "Browse members by type and see the classical relation between you. No compatibility percentage.",
            },
          ].map((item) => (
            <div key={item.title} className="max-w-sm">
              <h2 className="font-serif text-2xl text-paper">{item.title}</h2>
              <p className="mt-3 leading-7 text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
