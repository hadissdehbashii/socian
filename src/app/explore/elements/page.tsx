import type { Metadata } from "next";
import Link from "next/link";
import { ELEMENT_INFO, ELEMENTS } from "@socion/domain";
import { Disclaimer } from "@/components/disclaimer";

export const metadata: Metadata = { title: "Information elements" };

export default function ElementsIndex() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl text-paper">Eight information elements</h1>
      <p className="mt-4 leading-7 text-muted">
        An IM element is a kind of information, not a personality trait. Extraverted intuition is
        not “being creative.” It is a channel: alternative meanings, unused potential, what a
        situation could become if you changed the frame.
      </p>
      <ul className="mt-10 space-y-6">
        {ELEMENTS.map((code) => {
          const info = ELEMENT_INFO[code];
          return (
            <li key={code} className="border-t border-white/10 pt-5">
              <Link href={`/explore/elements/${code.toLowerCase()}`} className="font-serif text-2xl text-paper hover:text-gilt">
                {code} · {info.name}
              </Link>
              <p className="mt-2 text-muted">{info.gist}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-10 text-sm text-muted">
        Also written as “aspects.” SHS and some later authors split or rename them; scoring here
        stays with the eight classical names.
      </p>
      <Disclaimer />
    </div>
  );
}
