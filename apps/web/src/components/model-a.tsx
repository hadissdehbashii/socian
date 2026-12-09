"use client";

import { MODEL_A_GRID, MODEL_A_POSITIONS, TIMS, type TimCode } from "@socion/domain";
import { useState } from "react";
import { QUADRA_COLOR } from "@/lib/quadra";
import { cn } from "@/lib/utils";

export function ModelADiagram({
  type,
  interactive = true,
}: {
  type: TimCode;
  interactive?: boolean;
}) {
  const tim = TIMS[type];
  const [open, setOpen] = useState<number | null>(1);

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
      <div
        className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-gilt/40 bg-gilt/30"
        role="group"
        aria-label={`Model A for ${tim.code}`}
      >
        {MODEL_A_GRID.flat().map((position) => {
          const meta = MODEL_A_POSITIONS[position - 1];
          const element = tim.modelA[position - 1];
          const selected = open === position;
          return (
            <button
              key={position}
              type="button"
              disabled={!interactive}
              onClick={() => setOpen(position)}
              className={cn(
                "min-h-24 p-3 text-left transition-[background-color,transform] duration-200",
                meta.valued ? "bg-ink-2" : "bg-ink",
                selected ? "bg-ink-3" : "",
              )}
              style={{ boxShadow: selected ? `inset 3px 0 0 ${QUADRA_COLOR[tim.quadra]}` : undefined }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-serif text-2xl text-paper">{element}</span>
                <span className="text-[11px] text-muted">{meta.name}</span>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-muted">
                {meta.strong ? "strong" : "weak"} · {meta.valued ? "valued" : "unvalued"} ·{" "}
                {meta.conscious ? "mental" : "vital"}
              </p>
            </button>
          );
        })}
      </div>
      {open ? (
        <aside className="border border-white/10 bg-ink-2 p-4 text-sm leading-relaxed text-muted">
          <p className="font-serif text-lg text-paper">
            {TIMS[type].modelA[open - 1]} · {MODEL_A_POSITIONS[open - 1].name}
          </p>
          <p className="mt-2">
            Position {open} in {MODEL_A_POSITIONS[open - 1].block}. This is how {type} handles{" "}
            {TIMS[type].modelA[open - 1]} — not a score, a role.
          </p>
          <p className="mt-3 text-xs">
            The grid is inert | contact. Numbers are not left-to-right.
          </p>
        </aside>
      ) : null}
    </div>
  );
}
