import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MODEL_A_POSITIONS,
  TIM_CODES,
  TIMS,
  activityOf,
  conflictOf,
  dualOf,
  getTim,
  mirrorOf,
  type TimCode,
} from "@socion/domain";
import { ModelADiagram } from "@/components/model-a";
import { Disclaimer } from "@/components/disclaimer";
import { QUADRA_COLOR } from "@/lib/quadra";
import { TypeTalk } from "@/components/type-people";

export function generateStaticParams() {
  return TIM_CODES.map((code) => ({ code: code.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const tim = getTim(code);
  return { title: tim ? `${tim.code} · ${tim.name}` : "Type" };
}

export default async function TypePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const tim = getTim(code);
  if (!tim) notFound();
  const dual = dualOf(tim.code);
  const conflict = conflictOf(tim.code);
  const mirror = mirrorOf(tim.code);
  const activity = activityOf(tim.code);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gilt">
        {tim.quadra} · {tim.temperament} · {tim.club}
      </p>
      <h1 className="mt-2 font-serif text-5xl text-paper">
        {tim.code}{" "}
        <span className="text-3xl text-muted">
          {tim.western} · {tim.name}
        </span>
      </h1>
      <p className="mt-2 text-muted">Classical nickname: {tim.nickname}</p>
      <div className="mt-8 cave-card">
        <p className="text-center text-sm text-muted">
          {tim.code} talking with dual {dual}
        </p>
        <TypeTalk a={tim.code} b={dual} className="mt-2 flex items-end justify-center gap-2 sm:gap-8" />
      </div>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{tim.summary}</p>
      <p className="mt-4 text-sm text-muted">
        j/p here is the rationality of the leading function ({tim.jungian.rationality}). It is not
        MBTI J/P. See{" "}
        <Link href="/explore/dichotomies" className="text-gilt">
          dichotomies
        </Link>
        .
      </p>

      <div className="mt-10">
        <ModelADiagram type={tim.code} />
      </div>

      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-2xl text-paper">Often fluent</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
            {tim.strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-2xl text-paper">Often expensive</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
            {tim.challenges.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl text-paper">Misreadings</h2>
        <ul className="mt-3 space-y-2 text-muted">
          {tim.misconceptions.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl text-paper">Functions in this TIM</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {tim.modelA.map((el, i) => (
            <li key={el} className="border-t border-white/10 pt-3 text-sm text-muted">
              <span className="text-paper">
                {i + 1}. {MODEL_A_POSITIONS[i].name}
              </span>{" "}
              ·{" "}
              <Link href={`/explore/elements/${el.toLowerCase()}`} className="text-gilt">
                {el}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl text-paper">Nearby in the socion</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["Dual", dual, "Complementary Super-Id / Ego mapping. Not a dating recommendation."],
              ["Activation", activity, "Same quadra, energizing in bursts."],
              ["Mirror", mirror, "Ego elements swapped."],
              ["Conflict", conflict, "Leading function meets the other’s Vulnerable function."],
            ] as const
          ).map(([label, other, note]) => (
            <Link
              key={label}
              href={`/explore/types/${other.toLowerCase()}`}
              className="border border-white/10 p-4 hover:border-gilt"
            >
              <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
              <p className="mt-1 font-serif text-2xl text-paper">
                {other}{" "}
                <span className="text-base text-muted">{TIMS[other as TimCode].western}</span>
              </p>
              <p className="mt-2 text-sm text-muted">{note}</p>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-sm">
          <Link
            href={`/explore/compare?a=${tim.code.toLowerCase()}&b=${dual.toLowerCase()}`}
            className="text-gilt"
          >
            Compare with dual
          </Link>
          {" · "}
          <Link href={`/explore/quadras/${tim.quadra}`} className="text-gilt">
            {tim.quadra} quadra
          </Link>
        </p>
      </section>

      <p className="mt-10 inline-flex items-center gap-2 text-sm text-muted">
        <span className="h-2 w-2 rounded-full" style={{ background: QUADRA_COLOR[tim.quadra] }} />
        Quadra color is a teaching chip, not a personality.
      </p>
      <Disclaimer />
    </div>
  );
}
