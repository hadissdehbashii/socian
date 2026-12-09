import type { ReactNode } from "react";

export function Manuscript({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker?: string;
  children: ReactNode;
}) {
  return (
    <article className="manuscript mx-auto my-10 max-w-3xl px-6 py-10 sm:px-12">
      {kicker ? <p className="text-xs uppercase tracking-[0.2em] text-[#7a6a52]">{kicker}</p> : null}
      <h1 className="font-serif text-4xl leading-tight">{title}</h1>
      <div className="prose prose-stone mt-6 max-w-none">{children}</div>
    </article>
  );
}

export function Disclaimer({ children }: { children?: ReactNode }) {
  return (
    <p className="mt-8 border-t border-white/10 pt-4 text-sm leading-6 text-muted">
      {children ??
        "Socionics is an educational model of information metabolism. It is not a diagnosis, not a hiring tool, and not a forecast of anyone’s life."}
    </p>
  );
}
