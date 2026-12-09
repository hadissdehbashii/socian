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

export function NightDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="aurora absolute -top-24 left-1/2 h-[28rem] w-[46rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(210,153,40,0.35),transparent_68%)] blur-2xl" />
      <div className="aurora bob-delay absolute top-10 right-[8%] h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(201,69,49,0.22),transparent_70%)] blur-xl" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMin slice">
        <g fill="#c56026">
          <circle className="star" cx="80" cy="60" r="1.4" />
          <circle className="star" cx="180" cy="110" r="1" style={{ animationDelay: "-1s" }} />
          <circle className="star" cx="320" cy="40" r="1.6" style={{ animationDelay: "-2s" }} />
          <circle className="star" cx="540" cy="90" r="1.1" />
          <circle className="star" cx="780" cy="50" r="1.5" style={{ animationDelay: "-0.6s" }} />
          <circle className="star" cx="980" cy="120" r="1.2" />
          <circle className="star" cx="1100" cy="70" r="1.7" style={{ animationDelay: "-1.8s" }} />
          <circle className="star" cx="240" cy="180" r="1" />
          <circle className="star" cx="860" cy="160" r="1.3" />
        </g>
      </svg>
    </div>
  );
}

export function PathDots() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-0 hidden h-full w-full md:block" viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden>
      <path
        className="path-pulse"
        d="M50 20 C20 120 80 200 50 300 C18 400 78 480 50 580 C22 660 70 720 50 780"
        fill="none"
        stroke="#c56026"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeDasharray="6 10"
      />
    </svg>
  );
}

export const WORLD_LEVELS = [
  {
    href: "/assessment",
    level: "01",
    title: "Discover yourself",
    body: "Situational items, hidden IM-element scoring, and adaptive follow-ups when two types are still fighting.",
    cta: "Enter the assessment",
    glow: "#c94531",
    accent: "from-beta/20",
  },
  {
    href: "/explore",
    level: "02",
    title: "Walk the map",
    body: "Sixteen type dossiers, eight elements, quadras, and intertype relations written as theory — not dating advice.",
    cta: "Open the hub",
    glow: "#2a6f62",
    accent: "from-gamma/20",
  },
  {
    href: "/people",
    level: "03",
    title: "Meet other travelers",
    body: "Browse members by type and see the classical relation between you. No compatibility percentage.",
    cta: "Browse people",
    glow: "#c56026",
    accent: "from-gilt/20",
  },
  {
    href: "/explore/model-a",
    level: "04",
    title: "Model A",
    body: "Eight positions. Strength, valuation, and the four blocks — the grid every TIM is built from.",
    cta: "Read the model",
    glow: "#8b8f3d",
    accent: "from-alpha/20",
  },
] as const;

export const JOURNEY: { label: string; hint: string; here?: boolean }[] = [
  { label: "Question", hint: "Situations, not slogans" },
  { label: "Hypothesis", hint: "A TIM with alternatives" },
  { label: "You are here", hint: "Change it when evidence does", here: true },
  { label: "Theory", hint: "The map under the type" },
  { label: "People", hint: "Relations, not scores" },
];
