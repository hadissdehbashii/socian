import Link from "next/link";
import { ModelADiagram } from "@/components/model-a";
import { DESTINATIONS } from "@/components/adventure";
import { TalkingCrowd } from "@/components/type-people";

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 pb-8 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
        <div>
          <h1 className="display text-5xl text-paper sm:text-7xl">Socion</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            How you take in the world is not a four-letter costume. Socion is a typing engine, a
            connected encyclopedia, and a directory of people who take Model A seriously — including
            its limits.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="btn btn-primary">
              Take the assessment
            </Link>
            <Link href="/explore" className="btn btn-ghost">
              Read the theory
            </Link>
          </div>
          <p className="mt-6 max-w-xl text-sm text-muted">
            Results come with alternatives, a confidence cap, and the evidence that moved them. Type
            is a hypothesis you can change.
          </p>
        </div>
        <div className="relative">
          <TalkingCrowd />
          <p className="mt-2 text-center text-sm text-muted">Types mid-conversation</p>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-3xl px-4 py-10">
        <ol className="stagger-in space-y-4">
          {DESTINATIONS.map((place) => (
            <li key={place.href}>
              <Link
                href={place.href}
                className="cave-card block"
                style={{ ["--cave-glow" as string]: place.glow }}
              >
                <h2 className="text-2xl text-paper">{place.title}</h2>
                <p className="mt-2 leading-7 text-muted">{place.body}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-4 py-16">
        <p className="mb-3 text-sm text-muted">Interactive Model A · ILE as an example</p>
        <ModelADiagram type="ILE" />
      </section>
    </div>
  );
}
