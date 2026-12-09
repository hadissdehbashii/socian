import type { Metadata } from "next";
import Link from "next/link";
import { QUADRA_INFO, TIM_LIST } from "@socion/domain";
import { QUADRA_COLOR } from "@/lib/quadra";
import { Disclaimer } from "@/components/disclaimer";
import { TypePerson } from "@/components/type-people";

export const metadata: Metadata = { title: "Sixteen types" };

export default function TypesIndex() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-ice">Sixteen TIMs</p>
      <h1 className="mt-2 text-4xl text-paper sm:text-5xl">The type atlas</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Each type of information metabolism is a placement of eight elements into Model A. The
        figures talk in pairs — same illustration language, different people.
      </p>
      <div className="mt-12 space-y-10">
        {Object.entries(QUADRA_INFO).map(([key, info]) => {
          const types = TIM_LIST.filter((t) => t.quadra === key);
          return (
            <section key={key}>
              <h2 className="flex items-center gap-2 text-2xl text-paper">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: QUADRA_COLOR[key] }} />
                {info.name}
              </h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {types.map((t, i) => (
                  <li key={t.code}>
                    <Link
                      href={`/explore/types/${t.code.toLowerCase()}`}
                      className="cave-card flex items-center gap-3"
                      style={{ ["--cave-glow" as string]: QUADRA_COLOR[key] }}
                    >
                      <TypePerson
                        code={t.code}
                        talking
                        flip={i % 2 === 1}
                        delay={`${(i % 4) * 0.7}s`}
                        className="h-36 w-28 shrink-0"
                      />
                      <span>
                        <span className="font-serif text-xl text-paper">{t.code}</span>
                        <span className="ml-2 text-sm text-muted">
                          {t.western} · {t.name}
                        </span>
                        <p className="mt-1 text-sm text-muted">{t.summary}</p>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <Disclaimer />
    </div>
  );
}
