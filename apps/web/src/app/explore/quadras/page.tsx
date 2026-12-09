import type { Metadata } from "next";
import Link from "next/link";
import { QUADRA_INFO, QUADRAS } from "@socion/domain";
import { QUADRA_COLOR } from "@/lib/quadra";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Quadras" };

export default function QuadrasIndex() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl text-paper">Quadras</h1>
      <p className="mt-4 leading-7 text-muted">
        A quadra is four types that value the same four information elements. Shared values do not
        mean friendship. They mean the same kinds of information feel like the point of life.
      </p>
      <ul className="mt-10 space-y-8">
        {QUADRAS.map((q) => {
          const info = QUADRA_INFO[q];
          return (
            <li key={q} className="border-t border-white/10 pt-6">
              <Link href={`/explore/quadras/${q}`} className="flex items-center gap-3 font-serif text-3xl text-paper hover:text-gilt">
                <span className="h-3 w-3 rounded-full" style={{ background: QUADRA_COLOR[q] }} />
                {info.name}
              </Link>
              <p className="mt-3 text-muted">{info.values}</p>
              <p className="mt-2 text-sm text-muted">
                Valued: {info.elements.join(" · ")} · Types: {info.types.join(", ")}
              </p>
            </li>
          );
        })}
      </ul>
      <Disclaimer />
    </div>
  );
}
