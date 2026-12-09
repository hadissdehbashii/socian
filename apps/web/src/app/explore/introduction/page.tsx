import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Introduction" };

export default function IntroductionPage() {
  return (
    <article className="manuscript mx-auto my-10 max-w-3xl px-6 py-10 sm:px-12">
      <h1 className="font-serif text-4xl">What this model is for</h1>
      <div className="prose prose-stone mt-6 max-w-none">
        <p>
          Socionics is a theory of <em>information metabolism</em>: how a psyche takes in, values,
          and produces eight kinds of information. Augusta’s Model A places those eight information
          elements into eight functional roles. The sixteen types (TIMs) are the sixteen legal
          placements.
        </p>
        <p>
          It is not Myers-Briggs. The four-letter lookalike codes in Socionics use{" "}
          <strong>j/p for the rationality of the leading function</strong>, which is the opposite
          convention from MBTI J/P for many types. If you arrive from 16Personalities, read{" "}
          <Link href="/explore/dichotomies">dichotomies</Link> before you trust a letter match.
        </p>
        <p>
          Classical Socionics also describes <Link href="/explore/relations">intertype relations</Link>{" "}
          — patterns of how two Model A structures interact. Those patterns are about information,
          not destiny, romance, or hiring.
        </p>
        <p>
          This site’s engine is a short adaptive questionnaire. Published work on long Talanov-style
          instruments suggests leading-type agreement in the low-to-mid 80s in some samples;
          four-dichotomy quizzes do worse. We cap displayed confidence and keep alternatives in view
          because a website cannot know you.
        </p>
        <p>
          Other schools exist. Gulenko’s SHS, DCNH subtypes, and Reinin dichotomies as typing tools
          are not used in scoring here. You will see them flagged when a page would otherwise
          silently mix traditions.
        </p>
        <p>
          Continue to <Link href="/explore/model-a">Model A</Link> or the{" "}
          <Link href="/explore/elements">eight elements</Link>.
        </p>
      </div>
    </article>
  );
}
