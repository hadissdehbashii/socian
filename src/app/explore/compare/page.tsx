import type { Metadata } from "next";
import { getTim, type TimCode } from "@socion/domain";
import { CompareForm } from "./compare-form";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Compare types" };

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const sp = await searchParams;
  const a = (getTim(sp.a ?? "ile")?.code ?? "ILE") as TimCode;
  const b = (getTim(sp.b ?? "lii")?.code ?? "LII") as TimCode;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-serif text-4xl text-paper">Compare types</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Two Model A placements and the classical relation from A toward B. Information interaction,
        not a score.
      </p>
      <div className="mt-8">
        <CompareForm a={a} b={b} />
      </div>
      <Disclaimer />
    </div>
  );
}
