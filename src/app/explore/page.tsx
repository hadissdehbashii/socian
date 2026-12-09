import Link from "next/link";
import { ELEMENT_INFO, QUADRA_INFO, TIM_LIST } from "@socion/domain";
import { TypeTalk } from "@/components/type-people";

const chapters = [
  { href: "/explore/introduction", title: "Introduction", body: "What classical Socionics claims, and what it does not." },
  { href: "/explore/model-a", title: "Model A", body: "Eight positions. Strength, valuation, and the four blocks." },
  { href: "/explore/elements", title: "Information elements", body: "Ne, Ni, Se, Si, Te, Ti, Fe, Fi as channels, not traits." },
  { href: "/explore/types", title: "The sixteen types", body: "Each TIM as a placement of those eight channels." },
  { href: "/explore/quadras", title: "Quadras", body: "Four clubs of valued elements." },
  { href: "/explore/relations", title: "Intertype relations", body: "Information interaction, not a relationship forecast." },
  { href: "/explore/dichotomies", title: "Jungian dichotomies", body: "Including the j/p trap for MBTI readers." },
  { href: "/explore/mistyping", title: "Mistyping", body: "Common confusions and why tests wobble." },
  { href: "/explore/compare", title: "Compare types", body: "Set two TIMs beside each other." },
];

const glows = ["#c94531", "#2a6f62", "#c56026", "#8b8f3d"];

export default function ExploreIndex() {
  return (
    <article className="relative mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-ice">Knowledge hub</p>
      <h1 className="mt-2 text-4xl text-paper sm:text-5xl">Walk the map</h1>
      <p className="mt-4 leading-7 text-muted">
        Classical Model A, after Aushra Augusta. Other schools (SHS, DCNH, Reinin as typing axes)
        are noted as variants, not scored.
      </p>
      <div className="mt-8 cave-card">
        <TypeTalk a="ILE" b="SEI" />
        <p className="mt-2 text-center text-sm text-muted">ILE and SEI — duals in conversation</p>
      </div>
      <ol className="mt-10 space-y-4">
        {chapters.map((c, i) => (
          <li key={c.href}>
            <Link
              href={c.href}
              className="cave-card block"
              style={{ ["--cave-glow" as string]: glows[i % glows.length] }}
            >
              <span className="level-pill">Level {String(i + 1).padStart(2, "0")}</span>
              <h2 className="mt-3 text-2xl text-paper">{c.title}</h2>
              <p className="mt-2 text-muted">{c.body}</p>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-12 text-sm text-muted">
        {TIM_LIST.length} types · {Object.keys(ELEMENT_INFO).length} elements ·{" "}
        {Object.keys(QUADRA_INFO).length} quadras
      </p>
    </article>
  );
}
