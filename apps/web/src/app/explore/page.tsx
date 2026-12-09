import Link from "next/link";
import { ELEMENT_INFO, QUADRA_INFO, TIM_LIST } from "@socion/domain";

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

export default function ExploreIndex() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl text-paper">Knowledge hub</h1>
      <p className="mt-4 leading-7 text-muted">
        Classical Model A, after Aushra Augusta. Other schools (SHS, DCNH, Reinin as typing axes)
        are noted as variants, not scored.
      </p>
      <ol className="mt-10 space-y-6">
        {chapters.map((c) => (
          <li key={c.href} className="border-t border-white/10 pt-6">
            <Link href={c.href} className="font-serif text-2xl text-paper hover:text-gilt">
              {c.title}
            </Link>
            <p className="mt-2 text-muted">{c.body}</p>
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
