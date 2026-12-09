import { ViewTransition } from "react";
import { TIMS, TIM_CODES, type TimCode } from "@socion/domain";

type Hair = "short" | "long" | "bun" | "curly" | "fade" | "pony" | "crop" | "wave";
type Extra = "none" | "beard" | "glasses" | "phones" | "bun-stick";
type Pose = "book" | "talk" | "listen" | "point" | "read" | "wave";

type Look = {
  skin: string;
  hair: string;
  hairStyle: Hair;
  shirt: string;
  accent: string;
  extra: Extra;
  pose: Pose;
};

const LOOKS: Record<TimCode, Look> = {
  ILE: { skin: "#F1C7A3", hair: "#603A28", hairStyle: "curly", shirt: "#2A6F62", accent: "#F3DEB2", extra: "none", pose: "point" },
  SEI: { skin: "#E8B898", hair: "#C56026", hairStyle: "wave", shirt: "#8B8F3D", accent: "#F3DEB2", extra: "none", pose: "book" },
  ESE: { skin: "#F3D1B0", hair: "#73352B", hairStyle: "pony", shirt: "#C94531", accent: "#F3DEB2", extra: "none", pose: "wave" },
  LII: { skin: "#D4A07A", hair: "#3A2418", hairStyle: "crop", shirt: "#6F7B32", accent: "#F3DEB2", extra: "glasses", pose: "read" },
  SLE: { skin: "#C6865A", hair: "#1F1410", hairStyle: "fade", shirt: "#C94531", accent: "#F3DEB2", extra: "beard", pose: "talk" },
  IEI: { skin: "#E8B898", hair: "#2A6F62", hairStyle: "long", shirt: "#73352B", accent: "#F3DEB2", extra: "none", pose: "listen" },
  EIE: { skin: "#F1C7A3", hair: "#C56026", hairStyle: "curly", shirt: "#C56026", accent: "#F3DEB2", extra: "none", pose: "talk" },
  LSI: { skin: "#D4A07A", hair: "#3A2418", hairStyle: "short", shirt: "#603A28", accent: "#F3DEB2", extra: "glasses", pose: "point" },
  SEE: { skin: "#C6865A", hair: "#1F1410", hairStyle: "bun", shirt: "#2A6F62", accent: "#F3DEB2", extra: "none", pose: "wave" },
  ILI: { skin: "#E8B898", hair: "#603A28", hairStyle: "fade", shirt: "#388A7F", accent: "#F3DEB2", extra: "phones", pose: "read" },
  LIE: { skin: "#F3D1B0", hair: "#C18A48", hairStyle: "short", shirt: "#C56026", accent: "#F3DEB2", extra: "none", pose: "talk" },
  ESI: { skin: "#D4A07A", hair: "#73352B", hairStyle: "wave", shirt: "#6F7B32", accent: "#F3DEB2", extra: "none", pose: "listen" },
  IEE: { skin: "#F1C7A3", hair: "#D29928", hairStyle: "curly", shirt: "#D29928", accent: "#73352B", extra: "none", pose: "book" },
  SLI: { skin: "#C6865A", hair: "#3A2418", hairStyle: "crop", shirt: "#388A7F", accent: "#F3DEB2", extra: "beard", pose: "listen" },
  LSE: { skin: "#E8B898", hair: "#1F1410", hairStyle: "short", shirt: "#73352B", accent: "#F3DEB2", extra: "glasses", pose: "point" },
  EII: { skin: "#F3D1B0", hair: "#603A28", hairStyle: "long", shirt: "#8B8F3D", accent: "#F3DEB2", extra: "none", pose: "book" },
};

// messy is not in Hair union used above - fix ILE to short with extra volume via curly
const STROKE = "#73352B";

function Hairdo({ look, cx, cy }: { look: Look; cx: number; cy: number }) {
  const { hair, hairStyle } = look;
  switch (hairStyle) {
    case "long":
      return (
        <>
          <path d={`M${cx - 22} ${cy + 8} C${cx - 28} ${cy + 48} ${cx - 18} ${cy + 70} ${cx - 10} ${cy + 72}`} fill={hair} stroke={STROKE} strokeWidth="3" />
          <path d={`M${cx + 22} ${cy + 8} C${cx + 28} ${cy + 48} ${cx + 18} ${cy + 70} ${cx + 10} ${cy + 72}`} fill={hair} stroke={STROKE} strokeWidth="3" />
          <ellipse cx={cx} cy={cy - 8} rx="24" ry="16" fill={hair} stroke={STROKE} strokeWidth="3" />
        </>
      );
    case "bun":
      return (
        <>
          <ellipse cx={cx} cy={cy - 8} rx="22" ry="14" fill={hair} stroke={STROKE} strokeWidth="3" />
          <circle cx={cx} cy={cy - 26} r="10" fill={hair} stroke={STROKE} strokeWidth="3" />
        </>
      );
    case "curly":
      return (
        <>
          <circle cx={cx - 16} cy={cy - 10} r="10" fill={hair} stroke={STROKE} strokeWidth="3" />
          <circle cx={cx + 16} cy={cy - 10} r="10" fill={hair} stroke={STROKE} strokeWidth="3" />
          <circle cx={cx} cy={cy - 20} r="11" fill={hair} stroke={STROKE} strokeWidth="3" />
          <circle cx={cx - 8} cy={cy - 4} r="8" fill={hair} />
          <circle cx={cx + 8} cy={cy - 4} r="8" fill={hair} />
        </>
      );
    case "pony":
      return (
        <>
          <ellipse cx={cx} cy={cy - 8} rx="22" ry="14" fill={hair} stroke={STROKE} strokeWidth="3" />
          <path d={`M${cx + 18} ${cy - 4} C${cx + 40} ${cy + 8} ${cx + 36} ${cy + 48} ${cx + 28} ${cy + 56}`} fill={hair} stroke={STROKE} strokeWidth="3" />
        </>
      );
    case "fade":
      return <path d={`M${cx - 20} ${cy + 4} Q${cx} ${cy - 28} ${cx + 20} ${cy + 4}`} fill={hair} stroke={STROKE} strokeWidth="3" />;
    case "crop":
      return <ellipse cx={cx} cy={cy - 6} rx="20" ry="12" fill={hair} stroke={STROKE} strokeWidth="3" />;
    case "wave":
      return (
        <>
          <path d={`M${cx - 24} ${cy + 6} C${cx - 26} ${cy - 22} ${cx + 8} ${cy - 26} ${cx + 22} ${cy - 4} C${cx + 10} ${cy + 8} ${cx - 8} ${cy + 4} ${cx - 24} ${cy + 6}`} fill={hair} stroke={STROKE} strokeWidth="3" />
        </>
      );
    default:
      return <ellipse cx={cx} cy={cy - 6} rx="22" ry="13" fill={hair} stroke={STROKE} strokeWidth="3" />;
  }
}

function Arms({
  pose,
  shirt,
  accent,
  talking,
}: {
  pose: Pose;
  shirt: string;
  accent: string;
  talking?: boolean;
}) {
  const armClass = talking ? "talk-arm" : undefined;
  if (pose === "point") {
    return (
      <>
        <path d="M42 108 C28 92 30 70 38 58" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
        <circle cx="40" cy="52" r="7" fill="#F1C7A3" stroke={STROKE} strokeWidth="3" />
        <path d="M40 44 L40 28" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
        <path d="M98 112 C112 128 108 150 96 158" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
      </>
    );
  }
  if (pose === "wave") {
    return (
      <>
        <path className={armClass} d="M100 108 C124 90 128 62 118 48" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
        <circle cx="116" cy="42" r="7" fill="#F1C7A3" stroke={STROKE} strokeWidth="3" />
        <path d="M40 112 C26 130 30 152 44 160" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
      </>
    );
  }
  if (pose === "talk") {
    return (
      <>
        <path className={armClass} d="M42 110 C24 100 22 78 34 70" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
        <circle cx="36" cy="64" r="7" fill="#F1C7A3" stroke={STROKE} strokeWidth="3" />
        <rect x="54" y="118" width="22" height="28" rx="4" fill={accent} stroke={STROKE} strokeWidth="3" />
        <path d="M100 114 C112 132 108 150 94 158" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
      </>
    );
  }
  if (pose === "listen") {
    return (
      <>
        <path d="M100 108 C118 96 122 78 108 70" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
        <circle cx="104" cy="64" r="7" fill="#F1C7A3" stroke={STROKE} strokeWidth="3" />
        <path d="M42 114 C30 132 34 152 48 160" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
      </>
    );
  }
  if (pose === "read") {
    return (
      <>
        <path d="M38 118 C28 130 32 148 46 156" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
        <path d="M102 118 C112 130 108 148 94 156" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
        <g transform="translate(46 124)">
          <rect width="22" height="28" rx="3" fill={shirt} stroke={STROKE} strokeWidth="3" />
          <rect x="22" width="22" height="28" rx="3" fill={accent} stroke={STROKE} strokeWidth="3" />
        </g>
      </>
    );
  }
  return (
    <>
      <path d="M40 112 C26 100 24 78 36 70" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
      <circle cx="38" cy="64" r="7" fill="#F1C7A3" stroke={STROKE} strokeWidth="3" />
      <g transform="translate(86 58)">
        <rect width="20" height="26" rx="3" fill={shirt} stroke={STROKE} strokeWidth="3" />
        <rect x="20" width="20" height="26" rx="3" fill={accent} stroke={STROKE} strokeWidth="3" />
      </g>
      <path d="M100 112 C114 128 110 148 96 156" fill="none" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
    </>
  );
}

export function TypePerson({
  code,
  talking = false,
  flip = false,
  delay = "0s",
  className = "h-44 w-32",
  labeled = false,
}: {
  code: TimCode;
  talking?: boolean;
  flip?: boolean;
  delay?: string;
  className?: string;
  labeled?: boolean;
}) {
  const look = LOOKS[code];
  const tim = TIMS[code];
  const cx = 70;
  const cy = 58;

  return (
    <svg viewBox="-8 -12 156 230" className={className} role="img" aria-label={`${tim.code} ${tim.name}, ${tim.nickname}`}>
      <g transform={flip ? "translate(140,0) scale(-1,1)" : undefined}>
      <g
        className={talking ? "talk-bob" : undefined}
        style={{ ["--talk-delay" as string]: delay, transformOrigin: "70px 180px" }}
      >
        <ellipse cx="70" cy="198" rx="34" ry="7" fill={STROKE} opacity="0.12" />
        <path d="M44 168 C44 188 50 198 70 198 C90 198 96 188 96 168" fill={look.shirt} stroke={STROKE} strokeWidth="3" />
        <path d="M40 108 C40 86 52 78 70 78 C88 78 100 86 100 108 L96 168 C90 176 50 176 44 168Z" fill={look.shirt} stroke={STROKE} strokeWidth="3.2" />
        <Arms pose={look.pose} shirt={look.accent} accent={look.hair} talking={talking} />
        <circle cx={cx} cy={cy} r="24" fill={look.skin} stroke={STROKE} strokeWidth="3.2" />
        <Hairdo look={look} cx={cx} cy={cy} />
        <circle cx={cx - 6} cy={cy + 2} r="2.4" fill={STROKE} />
        <circle cx={cx + 10} cy={cy + 2} r="2.4" fill={STROKE} />
        <path d={`M${cx + 16} ${cy + 4} Q${cx + 20} ${cy + 8} ${cx + 16} ${cy + 12}`} fill="none" stroke={STROKE} strokeWidth="2.2" strokeLinecap="round" />
        {talking ? (
          <ellipse className="talk-mouth" cx={cx} cy={cy + 12} rx="5" ry="3.2" fill={STROKE} />
        ) : (
          <path d={`M${cx - 6} ${cy + 12} Q${cx} ${cy + 16} ${cx + 6} ${cy + 12}`} fill="none" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
        )}
        {look.extra === "beard" ? (
          <path d={`M${cx - 12} ${cy + 10} Q${cx} ${cy + 28} ${cx + 12} ${cy + 10}`} fill={look.hair} stroke={STROKE} strokeWidth="2.5" />
        ) : null}
        {look.extra === "glasses" ? (
          <>
            <circle cx={cx - 8} cy={cy + 2} r="7" fill="none" stroke={STROKE} strokeWidth="2.6" />
            <circle cx={cx + 8} cy={cy + 2} r="7" fill="none" stroke={STROKE} strokeWidth="2.6" />
            <path d={`M${cx - 1} ${cy + 2} H${cx + 1}`} stroke={STROKE} strokeWidth="2.4" />
          </>
        ) : null}
        {look.extra === "phones" ? (
          <>
            <rect x={cx - 28} y={cy - 6} width="8" height="16" rx="3" fill={look.accent} stroke={STROKE} strokeWidth="2.4" />
            <rect x={cx + 20} y={cy - 6} width="8" height="16" rx="3" fill={look.accent} stroke={STROKE} strokeWidth="2.4" />
            <path d={`M${cx - 24} ${cy - 6} C${cx - 20} ${cy - 28} ${cx + 20} ${cy - 28} ${cx + 24} ${cy - 6}`} fill="none" stroke={STROKE} strokeWidth="3" />
          </>
        ) : null}
      </g>
      </g>
      {talking ? (
        <g className="talk-bubble" style={{ ["--talk-delay" as string]: delay }} transform={flip ? "translate(8 8)" : "translate(96 6)"}>
          <rect width="38" height="24" rx="12" fill="#F3DEB2" stroke={STROKE} strokeWidth="3" />
          <circle cx="10" cy="12" r="3" fill={STROKE} />
          <circle cx="19" cy="12" r="3" fill={STROKE} />
          <circle cx="28" cy="12" r="3" fill={STROKE} />
        </g>
      ) : null}
      {labeled ? (
        <text x="70" y="208" textAnchor="middle" fill={STROKE} fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui">
          {code}
        </text>
      ) : null}
    </svg>
  );
}

const CROWD: { code: TimCode; x: number; y: number; flip?: boolean; delay: string; z: number; hideOnMobile?: boolean }[] = [
  { code: "SLE", x: 0, y: 18, delay: "0s", z: 2, hideOnMobile: true },
  { code: "ESE", x: 10, y: 6, delay: "0.4s", z: 3, flip: true },
  { code: "LII", x: 24, y: 28, delay: "1.1s", z: 4, hideOnMobile: true },
  { code: "ILE", x: 32, y: 8, delay: "0.2s", z: 5 },
  { code: "SEI", x: 46, y: 22, delay: "1.6s", z: 6, flip: true },
  { code: "EIE", x: 58, y: 4, delay: "0.8s", z: 3, hideOnMobile: true },
  { code: "ILI", x: 64, y: 26, delay: "1.3s", z: 5, flip: true },
  { code: "SEE", x: 74, y: 10, delay: "0.6s", z: 4, hideOnMobile: true },
];

export function TalkingCrowd({ className = "h-auto w-full" }: { className?: string }) {
  return (
    <div className={`relative ${className}`} aria-label="Types talking with each other">
      {CROWD.map((p) => (
        <div
          key={p.code}
          className={p.hideOnMobile ? "absolute hidden w-[22%] sm:block" : "absolute w-[26%] sm:w-[22%]"}
          style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: p.z }}
        >
          <TypePerson code={p.code} talking flip={p.flip} delay={p.delay} className="h-auto w-full" />
        </div>
      ))}
      <div className="h-[15.5rem] sm:h-[17rem]" />
    </div>
  );
}

export function TypePortrait({
  code,
  talking = false,
  flip = false,
  delay = "0s",
  className = "h-44 w-32",
  labeled = false,
}: {
  code: TimCode;
  talking?: boolean;
  flip?: boolean;
  delay?: string;
  className?: string;
  labeled?: boolean;
}) {
  return (
    <ViewTransition name={`tim-${code}`} share="morph" default="none">
      <TypePerson
        code={code}
        talking={talking}
        flip={flip}
        delay={delay}
        className={className}
        labeled={labeled}
      />
    </ViewTransition>
  );
}

export function TypeTalk({
  a,
  b,
  className,
}: {
  a: TimCode;
  b: TimCode;
  className?: string;
}) {
  return (
    <div className={className ?? "flex items-end justify-center gap-2 sm:gap-6"}>
      <TypePortrait code={a} talking delay="0s" className="h-48 w-36 sm:h-56 sm:w-40" labeled />
      <TypePortrait code={b} talking flip delay="2s" className="h-48 w-36 sm:h-56 sm:w-40" labeled />
    </div>
  );
}

export const ALL_TYPE_CODES = TIM_CODES;
