import type { Metadata } from "next";
import Link from "next/link";
import { RELATION_COPY, RELATION_KINDS } from "@socion/domain";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Intertype relations" };

export default function RelationsIndex() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl text-paper">Intertype relations</h1>
      <p className="mt-4 leading-7 text-muted">
        Classical ITR describes how two Model A structures interact as information. It is not a
        compatibility percentage, a marriage forecast, or a reason to avoid someone. Duality is
        complementary information — not a dating recommendation.
      </p>
      <ul className="mt-10 space-y-5">
        {RELATION_KINDS.map((kind) => {
          const info = RELATION_COPY[kind];
          return (
            <li key={kind} className="border-t border-white/10 pt-5">
              <Link href={`/explore/relations/${kind}`} className="font-serif text-2xl text-paper hover:text-gilt">
                {info.name}
              </Link>
              {!info.symmetric ? (
                <span className="ml-2 text-xs uppercase tracking-wider text-gilt">asymmetric</span>
              ) : null}
              <p className="mt-2 text-muted">{info.summary}</p>
            </li>
          );
        })}
      </ul>
      <Disclaimer />
    </div>
  );
}
