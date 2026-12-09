export function CrystalMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M20 2.5 33 15.2 20 37.5 7 15.2Z" fill="#7ad4ff" stroke="#eaf8ff" strokeWidth="1.2" />
      <path d="M20 2.5 33 15.2 20 18Z" fill="#c8f4ff" />
      <path d="M20 2.5 20 37.5" stroke="#ffffff" strokeOpacity="0.45" />
      <path d="M7 15.2h26" stroke="#9bd8ff" strokeOpacity="0.7" />
    </svg>
  );
}

export function NightDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="aurora absolute -top-24 left-1/2 h-[28rem] w-[46rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(90,170,255,0.35),transparent_68%)] blur-2xl" />
      <div className="aurora bob-delay absolute top-10 right-[8%] h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(192,132,252,0.35),transparent_70%)] blur-xl" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMin slice">
        <g fill="#eef6ff">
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
      <FloatingCrystal className="bob absolute top-20 right-[10%] hidden h-14 w-14 opacity-90 lg:block" />
      <FloatingCrystal className="bob-slow bob-delay absolute top-36 right-[22%] hidden h-10 w-10 opacity-80 lg:block" tone="amethyst" />
      <FloatingCrystal className="bob absolute top-[22%] right-[6%] hidden h-8 w-8 opacity-70 xl:block" tone="moss" />
    </div>
  );
}

function FloatingCrystal({
  className,
  tone = "ice",
}: {
  className?: string;
  tone?: "ice" | "amethyst" | "moss";
}) {
  const fill = tone === "amethyst" ? "#c084fc" : tone === "moss" ? "#5ee9b5" : "#7ad4ff";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M32 4 52 24 32 60 12 24Z" fill={fill} opacity="0.95" />
      <path d="M32 4 32 60" stroke="#fff" strokeOpacity="0.45" />
      <path d="M12 24h40" stroke="#fff" strokeOpacity="0.25" />
      <path d="M32 4 44 24 32 36 20 24Z" fill="#fff" opacity="0.28" />
    </svg>
  );
}

export function ExplorerPortal() {
  return (
    <svg viewBox="0 0 420 360" className="h-auto w-full" role="img" aria-label="Traveler approaching a glowing Model A portal">
      <defs>
        <radialGradient id="portal-glow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#7ad4ff" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#07101f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ridge" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#1c335e" />
          <stop offset="1" stopColor="#0b1630" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="332" rx="150" ry="14" fill="#06101f" opacity="0.55" />
      <path d="M36 248 C88 178 96 124 142 114 C172 108 190 142 210 168 C230 142 254 104 288 114 C338 130 352 188 384 248 C360 286 280 312 210 312 C140 312 60 286 36 248Z" fill="url(#ridge)" />
      <path d="M78 248 C114 200 132 174 168 170 C192 168 200 192 210 210 C220 192 234 166 262 170 C308 176 326 220 348 254 C300 278 230 286 210 286 C188 286 116 274 78 248Z" fill="#0a1730" />
      <circle cx="210" cy="168" r="86" fill="url(#portal-glow)" />
      <g transform="translate(154 112)">
        <rect x="0" y="0" width="54" height="54" rx="10" fill="#10203f" stroke="#7ad4ff" strokeOpacity="0.7" />
        <text x="27" y="35" textAnchor="middle" fill="#eef6ff" fontSize="22" fontFamily="Georgia, serif">
          Ne
        </text>
        <rect x="58" y="0" width="54" height="54" rx="10" fill="#0c1730" stroke="#7ad4ff" strokeOpacity="0.35" />
        <text x="85" y="35" textAnchor="middle" fill="#8aa0c8" fontSize="22" fontFamily="Georgia, serif">
          Ti
        </text>
        <rect x="0" y="58" width="54" height="54" rx="10" fill="#0c1730" stroke="#7ad4ff" strokeOpacity="0.35" />
        <text x="27" y="93" textAnchor="middle" fill="#8aa0c8" fontSize="22" fontFamily="Georgia, serif">
          Fe
        </text>
        <rect x="58" y="58" width="54" height="54" rx="10" fill="#10203f" stroke="#7ad4ff" strokeOpacity="0.7" />
        <text x="85" y="93" textAnchor="middle" fill="#eef6ff" fontSize="22" fontFamily="Georgia, serif">
          Si
        </text>
      </g>
      <g transform="translate(78 214)">
        <ellipse cx="38" cy="86" rx="28" ry="8" fill="#050b16" opacity="0.45" />
        <path d="M28 78c8 6 20 6 28 0l4-22c2-14-8-24-18-24s-20 10-18 24z" fill="#121a2c" />
        <path d="M24 56c0-16 8-28 22-28 10 0 18 8 20 18" fill="#1b2744" />
        <circle cx="40" cy="38" r="11" fill="#1a243c" />
        <path d="M32 38c8-8 20-6 24 2" fill="none" stroke="#2a3b63" strokeWidth="4" strokeLinecap="round" />
        <path d="M54 52 78 24" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" />
        <g className="torch-flicker" style={{ transformBox: "fill-box", transformOrigin: "70px 18px" }}>
          <circle cx="82" cy="16" r="10" fill="#ffb45a" opacity="0.35" />
          <path d="M76 22c6-14 16-14 14-2 4-8-2-16-8-16-8 2-12 10-6 18z" fill="#ffb45a" />
          <path d="M80 18c3-7 8-7 7-1" fill="#fff4c8" />
        </g>
      </g>
      <text x="210" y="348" textAnchor="middle" fill="#8aa0c8" fontSize="11" letterSpacing="2.6">
        SCROLL DOWN
      </text>
    </svg>
  );
}

export function PathDots() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-0 hidden h-full w-full md:block" viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden>
      <path
        className="path-pulse"
        d="M50 20 C20 120 80 200 50 300 C18 400 78 480 50 580 C22 660 70 720 50 780"
        fill="none"
        stroke="#7ad4ff"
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
    glow: "#c084fc",
    accent: "from-amethyst/30",
  },
  {
    href: "/explore",
    level: "02",
    title: "Walk the map",
    body: "Sixteen type dossiers, eight elements, quadras, and intertype relations written as theory — not dating advice.",
    cta: "Open the hub",
    glow: "#7ad4ff",
    accent: "from-ice/30",
  },
  {
    href: "/people",
    level: "03",
    title: "Meet other travelers",
    body: "Browse members by type and see the classical relation between you. No compatibility percentage.",
    cta: "Browse people",
    glow: "#ffb45a",
    accent: "from-gilt/30",
  },
  {
    href: "/explore/model-a",
    level: "04",
    title: "Model A",
    body: "Eight positions. Strength, valuation, and the four blocks — the grid every TIM is built from.",
    cta: "Read the model",
    glow: "#5ee9b5",
    accent: "from-moss/30",
  },
] as const;

export const JOURNEY: { label: string; hint: string; here?: boolean }[] = [
  { label: "Question", hint: "Situations, not slogans" },
  { label: "Hypothesis", hint: "A TIM with alternatives" },
  { label: "You are here", hint: "Change it when evidence does", here: true },
  { label: "Theory", hint: "The map under the type" },
  { label: "People", hint: "Relations, not scores" },
];
