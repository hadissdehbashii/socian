import Link from "next/link";
import { ModelADiagram } from "@/components/model-a";
import { JOURNEY, NightDecor, PathDots, WORLD_LEVELS } from "@/components/adventure";
import { TalkingCrowd } from "@/components/type-people";

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <NightDecor />

      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 pb-8 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
        <div>
          <p className="text-sm font-semibold tracking-wide text-ice">Hi, this is</p>
          <h1 className="mt-2 text-5xl leading-[0.95] text-paper sm:text-7xl">Socion</h1>
          <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.28em] text-muted">
            Classical Model A · Information metabolism
          </p>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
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

      <section className="relative z-10 mx-auto max-w-3xl px-4 py-8">
        <PathDots />
        <ol className="relative space-y-8">
          {WORLD_LEVELS.map((level, index) => (
            <li
              key={level.href}
              className={index % 2 === 1 ? "md:ml-auto md:w-[86%]" : "md:w-[86%]"}
            >
              <Link
                href={level.href}
                className={`cave-card block bg-gradient-to-br ${level.accent} to-transparent`}
                style={{ ["--cave-glow" as string]: level.glow }}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="level-pill">Level {level.level}</span>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                    {level.cta} →
                  </span>
                </div>
                <h2 className="mt-4 text-2xl text-paper">{level.title}</h2>
                <p className="mt-2 leading-7 text-muted">{level.body}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative z-10 mx-auto mt-6 max-w-5xl px-4 pb-6">
        <div className="cave-card overflow-hidden bg-gradient-to-b from-ink-3/80 to-ink">
          <p className="text-center text-xs font-extrabold uppercase tracking-[0.24em] text-ice">
            The adventure map
          </p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-5">
            {JOURNEY.map((step) => (
              <li key={step.label} className="text-center">
                <div
                  className={
                    step.here
                      ? "mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gilt text-ink shadow-[0_0_24px_rgba(255,180,90,0.45)]"
                      : "mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-ice/30 bg-ink-2 text-ice"
                  }
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    {step.here ? "You" : step.label.slice(0, 3)}
                  </span>
                </div>
                <p className="mt-3 text-sm font-bold text-paper">{step.label}</p>
                <p className="mt-1 text-xs leading-5 text-muted">{step.hint}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-4 py-16">
        <p className="mb-3 text-sm text-muted">Interactive Model A · ILE as an example</p>
        <ModelADiagram type="ILE" />
      </section>
    </div>
  );
}
