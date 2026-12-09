import type { Metadata } from "next";
import Link from "next/link";
import { Manuscript } from "@/components/manuscript";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Mistyping" };

export default function MistypingPage() {
  return (
    <Manuscript kicker="Practice" title="Why types wobble">
      <p>
        A short questionnaire measures a state. Mood, audience, and prior Socionics reading all
        pull answers. Published long Talanov-style instruments sometimes report leading-type
        agreement in the low-to-mid 80s; four-letter dichotomy quizzes land nearer coin-flip-plus.
        Socion’s engine is closer to the short end. Treat the ranking as a hypothesis.
      </p>
      <h2>Common confusions</h2>
      <ul>
        <li>
          <Link href="/explore/types/ile">ILE</Link> / <Link href="/explore/types/iee">IEE</Link> —
          both Ne-leading. Ti vs Fi in the creative seat.
        </li>
        <li>
          <Link href="/explore/types/lii">LII</Link> / <Link href="/explore/types/ili">ILI</Link> —
          both “INT*” in amateur codes. Ti/Ne vs Ni/Te. j vs p.
        </li>
        <li>
          <Link href="/explore/types/esi">ESI</Link> / <Link href="/explore/types/eii">EII</Link> —
          both Fi-leading. Se vs Ne as creative.
        </li>
        <li>
          <Link href="/explore/types/sle">SLE</Link> / <Link href="/explore/types/see">SEE</Link> —
          both Se-leading. Ti vs Fi.
        </li>
        <li>
          <Link href="/explore/types/eie">EIE</Link> / <Link href="/explore/types/iei">IEI</Link> —
          Fe/Ni vs Ni/Fe. Rational vs irrational.
        </li>
        <li>
          <Link href="/explore/types/lie">LIE</Link> / <Link href="/explore/types/lse">LSE</Link> —
          Te leading with Ni vs Si.
        </li>
      </ul>
      <h2>Self-report traps</h2>
      <p>
        Super-Id is valued and weak. People often describe what they <em>want</em> as if they
        produced it. “I care about comfort” is not Si-leading. “I wish someone would just decide”
        can be suggestive Se, not SLE.
      </p>
      <p>
        Element bleed: “easy-going” is used for both Si and Ni; “logical” for both Te and Ti;
        “emotional” for both Fe and Fi. Situational items try to ask what information you attend to,
        not which adjective you like.
      </p>
      <p>
        MBTI import: see the <Link href="/explore/dichotomies">j/p trap</Link>. Do not confirm a
        type because the four letters look familiar.
      </p>
      <p>
        If two types stay close after a full session, read both dossiers, use{" "}
        <Link href="/explore/compare">compare</Link>, and look at which Model A weaknesses actually
        sting. You can override a suggested type on your profile; we will not silently overwrite a
        confirmed type on retake.
      </p>
      <Disclaimer />
    </Manuscript>
  );
}
