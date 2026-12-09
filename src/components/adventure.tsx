export function CrystalMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M20 2.5 33 15.2 20 37.5 7 15.2Z" fill="#c56026" stroke="#73352b" strokeWidth="1.6" />
      <path d="M20 2.5 33 15.2 20 18Z" fill="#d29928" />
      <path d="M20 2.5 20 37.5" stroke="#73352b" strokeOpacity="0.35" />
      <path d="M7 15.2h26" stroke="#73352b" strokeOpacity="0.45" />
    </svg>
  );
}

export const DESTINATIONS = [
  {
    href: "/assessment",
    title: "Discover yourself",
    body: "Situational items, hidden IM-element scoring, and adaptive follow-ups when two types are still fighting.",
    cta: "Take the assessment",
    glow: "#c94531",
  },
  {
    href: "/explore",
    title: "Read the theory",
    body: "Sixteen type dossiers, eight elements, quadras, and intertype relations written as theory — not dating advice.",
    cta: "Open the hub",
    glow: "#2a6f62",
  },
  {
    href: "/people",
    title: "Meet people",
    body: "Browse members by type and see the classical relation between you. No compatibility percentage.",
    cta: "Browse the directory",
    glow: "#c56026",
  },
] as const;
