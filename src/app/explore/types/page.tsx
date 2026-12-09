import type { Metadata } from "next";
import Link from "next/link";
import { QUADRA_INFO, TIM_LIST } from "@socion/domain";
import { QUADRA_COLOR } from "@/lib/quadra";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Sixteen types" };

export default function TypesIndex() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-ice">Sixteen TIMs</p>
      <h1 className="mt-2 text-4xl text-paper sm:text-5xl">The type atlas</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Each type of information metabolism is a placement of eight elements into Model A. The
        four-letter lookalikes use j/p for the rationality of the leading function — not MBTI J/P.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {Object.entries(QUADRA_INFO).map(([key, info]) => (
          <section
            key={key}
            className="cave-card"
            style={{ ["--cave-glow" as string]: QUADRA_COLOR[key] }}
          >
            <h2 className="flex items-center gap-2 text-2xl text-paper">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: QUADRA_COLOR[key] }} />
              {info.name}
            </h2>
            <ul className="mt-4 space-y-3">
              {TIM_LIST.filter((t) => t.quadra === key).map((t) => (
                <li key={t.code}>
                  <Link href={`/explore/types/${t.code.toLowerCase()}`} className="group block border-t border-white/10 pt-3">
                    <span className="font-serif text-xl text-paper group-hover:text-ice">
                      {t.code}
                    </span>
                    <span className="ml-2 text-sm text-muted">
                      {t.western} · {t.name}
                    </span>
                    <p className="mt-1 text-sm text-muted">{t.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Disclaimer />
    </div>
  );
}
