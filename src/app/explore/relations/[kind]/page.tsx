import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RELATION_COPY, RELATION_KINDS, TIM_CODES, relationOf, type RelationKind } from "@socion/domain";
import { Manuscript } from "@/components/manuscript";
import { Disclaimer } from "@/components/disclaimer";

export function generateStaticParams() {
  return RELATION_KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }): Promise<Metadata> {
  const { kind } = await params;
  const info = RELATION_COPY[kind as RelationKind];
  return { title: info ? info.name : "Relation" };
}

export default async function RelationPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const info = RELATION_COPY[kind as RelationKind];
  if (!info) notFound();
  const examples = TIM_CODES.flatMap((from) => {
    const to = TIM_CODES.find((other) => relationOf(from, other).kind === kind && other !== from);
    return to ? [`${from} → ${to}`] : [];
  }).slice(0, 4);

  return (
    <Manuscript kicker="Intertype relation" title={info.name}>
      <p>{info.summary}</p>
      <p>
        <strong>Ease, as theory:</strong> {info.ease}
      </p>
      <p>
        <strong>Friction, as theory:</strong> {info.friction}
      </p>
      <p>
        <strong>Model A:</strong> {info.modelA}
      </p>
      {!info.symmetric ? (
        <p>
          This relation is asymmetric. Benefit and supervision reverse when you swap who is “from”
          and who is “to.” Our people directory always explains the relation from your profile toward
          theirs.
        </p>
      ) : (
        <p>This relation is symmetric: A toward B is the same named pattern as B toward A.</p>
      )}
      <h2>Example pairs</h2>
      <p>{examples.join(" · ")}</p>
      <p>
        Read a worked type, then use{" "}
        <Link href="/explore/compare">compare</Link> to set two Model A diagrams beside each other.
      </p>
      <Disclaimer />
    </Manuscript>
  );
}
