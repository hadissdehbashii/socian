import type { Metadata } from "next";
import Link from "next/link";
import { Manuscript } from "@/components/manuscript";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Jungian dichotomies" };

export default function DichotomiesPage() {
  return (
    <Manuscript kicker="Theory" title="Jungian dichotomies, including the j/p trap">
      <p>
        Classical Socionics still uses four dichotomies: extraversion/introversion, intuition/sensing,
        logic/ethics, and rationality/irrationality. They are coarser than Model A. Two types can
        share letters and still occupy different functions.
      </p>
      <h2>The j/p trap</h2>
      <p>
        In Socionics, the last letter is the <em>rationality of the leading function</em>. Rational
        leading functions are Te, Ti, Fe, Fi (j). Irrational leading functions are Ne, Ni, Se, Si
        (p).
      </p>
      <p>
        MBTI J/P is a different convention: it marks the extraverted judging/perceiving preference
        in the stack. For introverts the two systems often flip. An MBTI INTJ is closer to Socionics
        ILI (INTp) than to LII (INTj). An MBTI INTP is closer to LII (INTj). If you import a
        16Personalities result letter-for-letter, you will mistype a large share of introverts.
      </p>
      <p>
        Our engine uses dichotomies as a <em>secondary</em> channel with lower weight than IM-element
        evidence, partly because MBTI vocabulary contaminates self-report.
      </p>
      <h2>The four poles in Model A language</h2>
      <ul>
        <li>
          <strong>E / I</strong> — whether the leading function is extraverted or introverted, not
          “outgoing.”
        </li>
        <li>
          <strong>N / S</strong> — whether the strongest perceiving element is intuitive or sensing.
        </li>
        <li>
          <strong>T / F</strong> — logic vs ethics (Ti/Te vs Fi/Fe), not IQ vs kindness.
        </li>
        <li>
          <strong>j / p</strong> — rational vs irrational leading function, as above.
        </li>
      </ul>
      <p>
        Reinin dichotomies (aristocracy, tactility, and so on) are used as typing tools in some
        schools. They are not scoring axes here. Continue to{" "}
        <Link href="/explore/mistyping">mistyping</Link> or the{" "}
        <Link href="/explore/types">sixteen types</Link>.
      </p>
      <Disclaimer />
    </Manuscript>
  );
}
