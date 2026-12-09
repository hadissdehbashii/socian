import type { Element, JungianCode, Quadra, TimCode } from "./types";
import { TIM_CODES } from "./types";

export type TimProfile = {
  code: TimCode;
  western: string;
  nickname: string;
  name: string;
  quadra: Quadra;
  temperament: "EJ" | "EP" | "IJ" | "IP";
  club: "researchers" | "socials" | "pragmatists" | "humanitarians";
  jungian: JungianCode;
  /** Model A elements in positions 1–8. */
  modelA: Element[];
  leading: Element;
  creative: Element;
  summary: string;
  strengths: string[];
  challenges: string[];
  misconceptions: string[];
};

const E = (extraversion: "E" | "I", intuition: "N" | "S", logic: "T" | "F", rationality: "j" | "p"): JungianCode => ({
  extraversion,
  intuition,
  logic,
  rationality,
});

export const TIMS: Record<TimCode, TimProfile> = {
  ILE: {
    code: "ILE",
    western: "ENTp",
    nickname: "Don Quixote",
    name: "Inventor",
    quadra: "alpha",
    temperament: "EP",
    club: "researchers",
    jungian: E("E", "N", "T", "p"),
    modelA: ["Ne", "Ti", "Se", "Fi", "Si", "Fe", "Ni", "Te"],
    leading: "Ne",
    creative: "Ti",
    summary:
      "Scouts possibility space and tests ideas for internal consistency. Attention goes first to what could exist, then to whether the structure holds.",
    strengths: [
      "Generating alternative frames when a plan stalls",
      "Spotting hidden variables and unused potential",
      "Explaining systems without needing social ceremony",
    ],
    challenges: [
      "Sustaining care for personal bonds as a structured duty",
      "Noticing bodily and domestic comfort until it fails",
      "Finishing one path when several still look interesting",
    ],
    misconceptions: [
      "Not simply 'the smart extravert' or a debate club personality.",
      "Ne-leading is not the same as MBTI Ne-auxiliary ENTP folklore; ILE is irrational (p).",
    ],
  },
  SEI: {
    code: "SEI",
    western: "ISFp",
    nickname: "Dumas",
    name: "Mediator",
    quadra: "alpha",
    temperament: "IP",
    club: "socials",
    jungian: E("I", "S", "F", "p"),
    modelA: ["Si", "Fe", "Ni", "Te", "Ne", "Ti", "Se", "Fi"],
    leading: "Si",
    creative: "Fe",
    summary:
      "Tracks sensory harmony and emotional atmosphere. Prefers to tune the immediate environment rather than push a long-range agenda.",
    strengths: [
      "Noticing what actually feels livable in a room, meal, or pace",
      "Softening group mood without making a speech about it",
      "Keeping daily life from becoming abstract or harsh",
    ],
    challenges: [
      "External efficiency and impersonal metrics",
      "Forecasting distant strategic outcomes",
      "Being pressured into aggressive territorial displays",
    ],
    misconceptions: [
      "Not 'lazy' or merely pleasure-seeking; Si here is a full information channel, not indulgence.",
      "Fe creative is expressive in service of comfort, not theatrical Beta Fe.",
    ],
  },
  ESE: {
    code: "ESE",
    western: "ESFj",
    nickname: "Hugo",
    name: "Enthusiast",
    quadra: "alpha",
    temperament: "EJ",
    club: "socials",
    jungian: E("E", "S", "F", "j"),
    modelA: ["Fe", "Si", "Te", "Ni", "Ti", "Ne", "Fi", "Se"],
    leading: "Fe",
    creative: "Si",
    summary:
      "Organizes people through visible emotion and shared sensory experience. Wants the group to feel alive and well looked-after.",
    strengths: [
      "Mobilizing a room toward a common mood",
      "Hosting, caretaking, and making occasions concrete",
      "Reading whether people are actually with you right now",
    ],
    challenges: [
      "Long, privately held timelines (Ni)",
      "Detached structural analysis when feelings are running",
      "Leaving people to their inner ethical solitude",
    ],
    misconceptions: [
      "Not interchangeable with ESI; ESE values Fe/Si, not Fi/Se.",
      "Warmth here is extraverted ethics, not a guarantee of private loyalty language.",
    ],
  },
  LII: {
    code: "LII",
    western: "INTj",
    nickname: "Robespierre",
    name: "Analyst",
    quadra: "alpha",
    temperament: "IJ",
    club: "researchers",
    jungian: E("I", "N", "T", "j"),
    modelA: ["Ti", "Ne", "Fi", "Se", "Fe", "Si", "Te", "Ni"],
    leading: "Ti",
    creative: "Ne",
    summary:
      "Builds internally consistent models and uses possibility to test them. Clarity of structure matters more than force or display.",
    strengths: [
      "Finding the rule that makes a messy field coherent",
      "Quietly generating options that fit a principle",
      "Holding a position without needing an audience",
    ],
    challenges: [
      "Direct force, status contests, and raw sensory pressure",
      "Personal ethical appeals that skip the model",
      "Performing enthusiasm on demand",
    ],
    misconceptions: [
      "LII is rational (j) with leading Ti — not ILI, whose leading is Ni.",
      "Not a cold machine; unvalued Fe is weak, not a moral defect.",
    ],
  },
  SLE: {
    code: "SLE",
    western: "ESTp",
    nickname: "Zhukov",
    name: "Marshal",
    quadra: "beta",
    temperament: "EP",
    club: "pragmatists",
    jungian: E("E", "S", "T", "p"),
    modelA: ["Se", "Ti", "Ne", "Fi", "Ni", "Fe", "Si", "Te"],
    leading: "Se",
    creative: "Ti",
    summary:
      "Reads force, territory, and timing in the present, then imposes a workable structure. Prefers impact over speculation.",
    strengths: [
      "Acting when the field is contested",
      "Simplifying a situation into what can be taken or held",
      "Protecting a group by occupying space others avoid",
    ],
    challenges: [
      "Private relational nuance and unspoken hurt",
      "Open-ended brainstorming with no object",
      "Comfort routines that feel like loss of initiative",
    ],
    misconceptions: [
      "Not 'the bully type'; Se is information about kinetic reality, not a character flaw.",
      "Creative Ti is structural, not the same as Te-leading LIE hustle.",
    ],
  },
  IEI: {
    code: "IEI",
    western: "INFp",
    nickname: "Yesenin",
    name: "Lyricist",
    quadra: "beta",
    temperament: "IP",
    club: "humanitarians",
    jungian: E("I", "N", "F", "p"),
    modelA: ["Ni", "Fe", "Si", "Te", "Se", "Ti", "Ne", "Fi"],
    leading: "Ni",
    creative: "Fe",
    summary:
      "Lives in unfolding meaning and emotional imagery. Tracks where a story is going more readily than what can be forced today.",
    strengths: [
      "Sensing the mood-arc of a person or era",
      "Giving events a narrative that others can feel",
      "Waiting for the ripe moment rather than forcing one",
    ],
    challenges: [
      "Instrumental logistics and impersonal output",
      "Bodily maintenance as a systematic project",
      "Being asked to seize territory in the room",
    ],
    misconceptions: [
      "Not EII; IEI values Ni/Fe (Beta), EII values Fi/Ne (Delta).",
      "Dreaminess is not incompetence — Te is weak and unvalued, not the leading channel.",
    ],
  },
  EIE: {
    code: "EIE",
    western: "ENFj",
    nickname: "Hamlet",
    name: "Mentor",
    quadra: "beta",
    temperament: "EJ",
    club: "humanitarians",
    jungian: E("E", "N", "F", "j"),
    modelA: ["Fe", "Ni", "Te", "Si", "Ti", "Se", "Fi", "Ne"],
    leading: "Fe",
    creative: "Ni",
    summary:
      "Conducts collective emotion along a sensed historical or personal arc. Wants people to feel the significance of what is happening.",
    strengths: [
      "Naming a shared feeling and giving it direction",
      "Holding a long emotional theme across time",
      "Speaking so a group knows where it stands morally-atmospherically",
    ],
    challenges: [
      "Quiet sensory pacing and bodily simplicity",
      "Detached optimization without a human plot",
      "Private Fi judgments that refuse the public mood",
    ],
    misconceptions: [
      "Not ESE; creative Ni is temporal and dramatic, not Si comfort.",
      "Stage presence is not the same as Fi-based personal ethics.",
    ],
  },
  LSI: {
    code: "LSI",
    western: "ISTj",
    nickname: "Maxim",
    name: "Inspector",
    quadra: "beta",
    temperament: "IJ",
    club: "pragmatists",
    jungian: E("I", "S", "T", "j"),
    modelA: ["Ti", "Se", "Fi", "Ne", "Fe", "Ni", "Te", "Si"],
    leading: "Ti",
    creative: "Se",
    summary:
      "Holds a clear system of rules and will enforce it in concrete space. Order is something you can point to.",
    strengths: [
      "Making standards explicit and checkable",
      "Standing ground when a boundary is tested",
      "Reducing chaos to a procedure that still works under pressure",
    ],
    challenges: [
      "Open possibility that dissolves the rule-set",
      "Personal exceptions that skip the structure",
      "Emotional improvisation without a frame",
    ],
    misconceptions: [
      "Not SLI; LSI is rational with leading Ti and valued Se, not Si/Te.",
      "Rigidity is a Super-Id/Ne tension, not proof of 'sensor stereotype.'",
    ],
  },
  SEE: {
    code: "SEE",
    western: "ESFp",
    nickname: "Napoleon",
    name: "Politician",
    quadra: "gamma",
    temperament: "EP",
    club: "socials",
    jungian: E("E", "S", "F", "p"),
    modelA: ["Se", "Fi", "Ne", "Ti", "Ni", "Te", "Si", "Fe"],
    leading: "Se",
    creative: "Fi",
    summary:
      "Moves in the social field through will and personal attachment. People and influence are handled as present-tense realities.",
    strengths: [
      "Reading who holds sway in a room",
      "Forming loyalties and drawing lines around 'my people'",
      "Pushing a personal agenda through contact, not theory",
    ],
    challenges: [
      "Abstract structural consistency (Ti)",
      "Waiting on a distant Ni plot",
      "Impersonal Fe atmosphere-management as a duty",
    ],
    misconceptions: [
      "Not SLE; SEE's creative Fi is personal ethics, not Ti structure.",
      "Ambition here is Se + Fi, not Te enterprise.",
    ],
  },
  ILI: {
    code: "ILI",
    western: "INTp",
    nickname: "Balzac",
    name: "Critic",
    quadra: "gamma",
    temperament: "IP",
    club: "researchers",
    jungian: E("I", "N", "T", "p"),
    modelA: ["Ni", "Te", "Si", "Fe", "Se", "Fi", "Ne", "Ti"],
    leading: "Ni",
    creative: "Te",
    summary:
      "Forecasts how processes will actually pay out, with a dry eye for waste. Time and effect matter more than inspiration.",
    strengths: [
      "Seeing where a trend dies before others admit it",
      "Cutting work that will not return value",
      "Holding a long, unsentimental timeline",
    ],
    challenges: [
      "Performing group emotion on cue",
      "Sensory self-care as a scheduled craft",
      "Seizing the moment by force of presence",
    ],
    misconceptions: [
      "Not LII; ILI is irrational Ni-leading, not Ti-leading.",
      "Pessimism is a Ni/Te flavor, not a clinical symptom.",
    ],
  },
  LIE: {
    code: "LIE",
    western: "ENTj",
    nickname: "Jack",
    name: "Entrepreneur",
    quadra: "gamma",
    temperament: "EJ",
    club: "pragmatists",
    jungian: E("E", "N", "T", "j"),
    modelA: ["Te", "Ni", "Fe", "Si", "Fi", "Se", "Ti", "Ne"],
    leading: "Te",
    creative: "Ni",
    summary:
      "Drives external processes toward a future payoff. Useful movement through time is the native language.",
    strengths: [
      "Turning a forecast into a sequence of actions",
      "Spotting inefficiency as a moral-neutral fact",
      "Keeping a venture pointed at an outcome",
    ],
    challenges: [
      "Slow sensory restoration",
      "Public emotional facilitation as an end in itself",
      "Ti hair-splitting that delays the shot",
    ],
    misconceptions: [
      "Not LSE; LIE is intuitive (Ni creative), not Si.",
      "Te is not 'being a jerk about work'; it is extraverted logic as a leading function.",
    ],
  },
  ESI: {
    code: "ESI",
    western: "ISFj",
    nickname: "Dreiser",
    name: "Guardian",
    quadra: "gamma",
    temperament: "IJ",
    club: "socials",
    jungian: E("I", "S", "F", "j"),
    modelA: ["Fi", "Se", "Ti", "Ne", "Te", "Ni", "Fe", "Si"],
    leading: "Fi",
    creative: "Se",
    summary:
      "Judges personal distance and will defend it. Relationships are real objects with edges, not a public mood.",
    strengths: [
      "Knowing who is close, who is not, and why that matters",
      "Acting when a personal boundary is crossed",
      "Loyalty that is specific, not theatrical",
    ],
    challenges: [
      "Open-ended Ne speculation",
      "Fe group cheer that ignores private judgment",
      "Systems talk that treats people as variables",
    ],
    misconceptions: [
      "Not EII; ESI values Se and is Gamma, not Delta Ne/Si.",
      "Judgment here is Fi, not Fe disapproval of the room's vibe.",
    ],
  },
  IEE: {
    code: "IEE",
    western: "ENFp",
    nickname: "Huxley",
    name: "Advisor",
    quadra: "delta",
    temperament: "EP",
    club: "humanitarians",
    jungian: E("E", "N", "F", "p"),
    modelA: ["Ne", "Fi", "Se", "Ti", "Si", "Te", "Ni", "Fe"],
    leading: "Ne",
    creative: "Fi",
    summary:
      "Sees potential in people and relationships. Possibilities are ethical as well as intellectual — who someone could become.",
    strengths: [
      "Noticing hidden motives and unused personal gifts",
      "Opening a stuck relationship to another reading",
      "Connecting people who would not find each other",
    ],
    challenges: [
      "Rigid Ti frameworks",
      "Sustained Fe performance for a crowd",
      "Force without a personal reason",
    ],
    misconceptions: [
      "Not ILE; IEE's creative function is Fi, not Ti.",
      "Helpfulness is not ESE hosting — it is Ne/Fi potential, often unsystematic.",
    ],
  },
  SLI: {
    code: "SLI",
    western: "ISTp",
    nickname: "Gabin",
    name: "Craftsman",
    quadra: "delta",
    temperament: "IP",
    club: "pragmatists",
    jungian: E("I", "S", "T", "p"),
    modelA: ["Si", "Te", "Ni", "Fe", "Ne", "Fi", "Se", "Ti"],
    leading: "Si",
    creative: "Te",
    summary:
      "Tunes comfort and method so work feels clean. Prefers a well-running process to a stirring speech.",
    strengths: [
      "Knowing how a tool, body, or workflow actually behaves",
      "Improving efficiency without making it a crusade",
      "Keeping life from becoming theoretically impressive and practically bad",
    ],
    challenges: [
      "Collective emotional theater",
      "Speculative brainstorming with no sensory test",
      "Being drafted into territorial conflict",
    ],
    misconceptions: [
      "Not LSI; SLI is irrational Si-leading with Te, not Ti/Se.",
      "Reserve is not ESI ethics; personal Fi is suggestive, not leading.",
    ],
  },
  LSE: {
    code: "LSE",
    western: "ESTj",
    nickname: "Stirlitz",
    name: "Administrator",
    quadra: "delta",
    temperament: "EJ",
    club: "pragmatists",
    jungian: E("E", "S", "T", "j"),
    modelA: ["Te", "Si", "Fe", "Ni", "Fi", "Ne", "Ti", "Se"],
    leading: "Te",
    creative: "Si",
    summary:
      "Organizes work and welfare in the real world. Results should be visible, scheduled, and decent to live inside.",
    strengths: [
      "Making operations run on time with decent conditions",
      "Translating goals into staffing, tools, and sequence",
      "Noticing when a process is wearing people down",
    ],
    challenges: [
      "Ni ambiguity and delayed meaning",
      "Fi exceptions that skip the procedure",
      "Playful Ne that rearranges the plan for sport",
    ],
    misconceptions: [
      "Not LIE; LSE is sensing, oriented to Si comfort of work, not Ni speculation.",
      "Managerial energy is Te/Si, not Se dominance.",
    ],
  },
  EII: {
    code: "EII",
    western: "INFj",
    nickname: "Dostoevsky",
    name: "Humanist",
    quadra: "delta",
    temperament: "IJ",
    club: "humanitarians",
    jungian: E("I", "N", "F", "j"),
    modelA: ["Fi", "Ne", "Ti", "Se", "Te", "Si", "Fe", "Ni"],
    leading: "Fi",
    creative: "Ne",
    summary:
      "Evaluates inner human quality and looks for kinder possibilities. Ideal relations matter more than winning the room.",
    strengths: [
      "Hearing what a person is like beneath their performance",
      "Imagining a more humane arrangement",
      "Holding ethical consistency over time",
    ],
    challenges: [
      "Direct Se pressure and confrontation as sport",
      "Te speed that treats people as throughput",
      "Fe that demands a public feeling now",
    ],
    misconceptions: [
      "Not IEI; EII is rational Fi-leading Delta, not Beta Ni/Fe.",
      "Gentleness is not SEI; the creative channel is Ne, not Fe.",
    ],
  },
};

export const TIM_LIST: TimProfile[] = TIM_CODES.map((code) => TIMS[code]);

export function getTim(code: string): TimProfile | undefined {
  const upper = code.toUpperCase() as TimCode;
  return TIMS[upper];
}

export function westernCode(tim: TimProfile): string {
  const { extraversion, intuition, logic, rationality } = tim.jungian;
  return `${extraversion}${intuition}${logic}${rationality}`;
}

export const QUADRA_INFO: Record<
  Quadra,
  { name: string; elements: Element[]; types: TimCode[]; values: string }
> = {
  alpha: {
    name: "Alpha",
    elements: ["Ne", "Ti", "Si", "Fe"],
    types: ["ILE", "SEI", "ESE", "LII"],
    values:
      "Shared interest in possibility, structural clarity, comfort, and open emotional exchange. Ideas are for playing with; the atmosphere should stay humane.",
  },
  beta: {
    name: "Beta",
    elements: ["Se", "Ti", "Ni", "Fe"],
    types: ["SLE", "IEI", "EIE", "LSI"],
    values:
      "Shared interest in force and hierarchy, rule, destiny-like time, and collective feeling. Life is a drama with sides.",
  },
  gamma: {
    name: "Gamma",
    elements: ["Se", "Fi", "Ni", "Te"],
    types: ["SEE", "ILI", "LIE", "ESI"],
    values:
      "Shared interest in impact, personal loyalty, long-range outcomes, and useful effect. Bonds and profits are both serious.",
  },
  delta: {
    name: "Delta",
    elements: ["Ne", "Fi", "Si", "Te"],
    types: ["IEE", "SLI", "LSE", "EII"],
    values:
      "Shared interest in human potential, personal ethics, sustainable comfort, and competent work. Life should be decent and improvable.",
  },
};

export const ELEMENT_INFO: Record<
  Element,
  { name: string; otherNames: string[]; gist: string }
> = {
  Ne: {
    name: "Extraverted Intuition",
    otherNames: ["ideas", "possibility", "potential"],
    gist: "Information about alternative meanings, hidden options, and what a situation could become if reframed.",
  },
  Ni: {
    name: "Introverted Intuition",
    otherNames: ["time", "trajectory", "unfolding"],
    gist: "Information about how processes ripen, decay, and land — the inner sense of timing and implication.",
  },
  Se: {
    name: "Extraverted Sensing",
    otherNames: ["force", "space", "impact"],
    gist: "Information about kinetic reality: who can act, what can be taken, how much pressure the field holds.",
  },
  Si: {
    name: "Introverted Sensing",
    otherNames: ["comfort", "sensation", "homeostasis"],
    gist: "Information about concrete wellbeing: rhythm, health, familiarity, and whether something feels livable.",
  },
  Te: {
    name: "Extraverted Logic",
    otherNames: ["efficiency", "facts", "method"],
    gist: "Information about external workability: procedures, rates, resources, and whether something actually functions.",
  },
  Ti: {
    name: "Introverted Logic",
    otherNames: ["structure", "consistency", "system"],
    gist: "Information about internal coherence: categories, rules, and whether a model contradicts itself.",
  },
  Fe: {
    name: "Extraverted Ethics",
    otherNames: ["emotion", "atmosphere", "expression"],
    gist: "Information about shared emotional states: the mood of a group and how feeling is being conducted.",
  },
  Fi: {
    name: "Introverted Ethics",
    otherNames: ["relations", "distance", "personal value"],
    gist: "Information about personal bonds and inner valuation: who is close, who is not, and what feels personally right.",
  },
};
