import Link from "next/link";
import { TIMS, type TimCode } from "@socion/domain";
import { QUADRA_COLOR } from "@/lib/quadra";

export function TypeMark({
  code,
  href,
}: {
  code: TimCode;
  href?: string;
}) {
  const tim = TIMS[code];
  const inner = (
    <span className="inline-flex items-baseline gap-2">
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ background: QUADRA_COLOR[tim.quadra] }}
        aria-hidden
      />
      <span className="font-serif text-lg">{code}</span>
      <span className="text-xs text-muted">{tim.western}</span>
    </span>
  );
  if (href) {
    return (
      <Link href={href} className="hover:text-gilt">
        {inner}
      </Link>
    );
  }
  return inner;
}
