export const TIM_CODES = [
  "ILE",
  "SEI",
  "ESE",
  "LII",
  "SLE",
  "IEI",
  "EIE",
  "LSI",
  "SEE",
  "ILI",
  "LIE",
  "ESI",
  "IEE",
  "SLI",
  "LSE",
  "EII",
] as const;

export type TimCode = (typeof TIM_CODES)[number];

export const ELEMENTS = ["Ne", "Ni", "Se", "Si", "Te", "Ti", "Fe", "Fi"] as const;
export type Element = (typeof ELEMENTS)[number];

export const QUADRAS = ["alpha", "beta", "gamma", "delta"] as const;
export type Quadra = (typeof QUADRAS)[number];

export const MODEL_A_POSITIONS = [
  { index: 1, name: "Leading", block: "Ego", strong: true, valued: true, conscious: true },
  { index: 2, name: "Creative", block: "Ego", strong: true, valued: true, conscious: true },
  { index: 3, name: "Role", block: "Super-Ego", strong: false, valued: false, conscious: true },
  { index: 4, name: "Vulnerable", block: "Super-Ego", strong: false, valued: false, conscious: true },
  { index: 5, name: "Suggestive", block: "Super-Id", strong: false, valued: true, conscious: false },
  { index: 6, name: "Mobilizing", block: "Super-Id", strong: false, valued: true, conscious: false },
  { index: 7, name: "Ignoring", block: "Id", strong: true, valued: false, conscious: false },
  { index: 8, name: "Demonstrative", block: "Id", strong: true, valued: false, conscious: false },
] as const;

export type ModelAPosition = (typeof MODEL_A_POSITIONS)[number];

/** Visual 2x4 (inert | contact), not left-to-right numbering. */
export const MODEL_A_GRID: [number, number][] = [
  [1, 2],
  [4, 3],
  [6, 5],
  [7, 8],
];

export type DichotomyPole = "E" | "I" | "N" | "S" | "T" | "F" | "j" | "p";

export type JungianCode = {
  extraversion: "E" | "I";
  intuition: "N" | "S";
  logic: "T" | "F";
  /** Socionics rationality of the leading function, not MBTI J/P. */
  rationality: "j" | "p";
};

export const RELATION_KINDS = [
  "identity",
  "duality",
  "activation",
  "mirror",
  "kindred",
  "semiduality",
  "business",
  "mirage",
  "superego",
  "extinguishment",
  "quasiidentity",
  "conflict",
  "benefactor",
  "beneficiary",
  "supervisor",
  "supervisee",
] as const;

export type RelationKind = (typeof RELATION_KINDS)[number];

export type QuestionKind = "situational" | "preference" | "discriminator";

export type ElementScores = Record<Element, number>;
export type DichotomyScores = Record<DichotomyPole, number>;

export type Evidence = {
  elements?: Partial<ElementScores>;
  dichotomies?: Partial<DichotomyScores>;
};

export type QuestionOption = {
  id: string;
  label: string;
  evidence: Evidence;
};

export type Question = {
  id: string;
  kind: QuestionKind;
  prompt: string;
  options: QuestionOption[];
  discriminates?: [TimCode, TimCode][];
};

export type EngineState = {
  askedIds: string[];
  elementScores: ElementScores;
  dichotomyScores: DichotomyScores;
  posterior: Record<TimCode, number>;
};

export type EvidenceItem = {
  questionId: string;
  prompt: string;
  optionLabel: string;
  effect: string;
};

export type AssessmentSnapshot = {
  topType: TimCode;
  alternatives: { type: TimCode; probability: number }[];
  confidence: number;
  displayConfidence: number;
  elementScores: ElementScores;
  dichotomyScores: DichotomyScores;
  posterior: Record<TimCode, number>;
  evidence: EvidenceItem[];
  contradictions: string[];
  shouldStop: boolean;
  nextQuestionId: string | null;
};
