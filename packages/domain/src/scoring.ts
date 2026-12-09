import { TIMS } from "./catalog";
import {
  CORE_TARGET,
  DISCRIMINATOR_QUESTIONS,
  MAX_QUESTIONS,
  MIN_ADAPTIVE,
  QUESTIONS,
  questionById,
} from "./questions";
import {
  ELEMENTS,
  TIM_CODES,
  type AssessmentSnapshot,
  type DichotomyPole,
  type DichotomyScores,
  type Element,
  type ElementScores,
  type EngineState,
  type EvidenceItem,
  type Question,
  type TimCode,
} from "./types";

/** Rank-like weights for Model A positions 1–8. Super-Id is weak on purpose. */
export const POSITION_WEIGHTS = [1.0, 0.72, 0.14, -0.42, 0.06, 0.16, 0.48, 0.64];

const DICHOTOMY_WEIGHT = 0.38;
const CONFIDENCE_CAP = 0.92;
const STOP_CONFIDENCE = 0.7;
const SOFTMAX_TEMP = 1.15;

const EMPTY_ELEMENTS = (): ElementScores =>
  Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as ElementScores;

const EMPTY_DICHOTOMIES = (): DichotomyScores => ({
  E: 0,
  I: 0,
  N: 0,
  S: 0,
  T: 0,
  F: 0,
  j: 0,
  p: 0,
});

export function emptyState(): EngineState {
  return {
    askedIds: [],
    elementScores: EMPTY_ELEMENTS(),
    dichotomyScores: EMPTY_DICHOTOMIES(),
    posterior: uniformPosterior(),
  };
}

export function uniformPosterior(): Record<TimCode, number> {
  const p = 1 / TIM_CODES.length;
  return Object.fromEntries(TIM_CODES.map((t) => [t, p])) as Record<TimCode, number>;
}

function softmax(scores: Record<TimCode, number>, temperature = SOFTMAX_TEMP): Record<TimCode, number> {
  const vals = TIM_CODES.map((t) => scores[t] / temperature);
  const max = Math.max(...vals);
  const exps = vals.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return Object.fromEntries(TIM_CODES.map((t, i) => [t, exps[i] / sum])) as Record<TimCode, number>;
}

export function scoreTim(elements: ElementScores, dichotomies: DichotomyScores, tim: TimCode): number {
  const profile = TIMS[tim];
  let s = 0;
  profile.modelA.forEach((el, idx) => {
    s += (elements[el] ?? 0) * POSITION_WEIGHTS[idx];
  });
  const j = profile.jungian;
  s += DICHOTOMY_WEIGHT * (dichotomies[j.extraversion] - dichotomies[j.extraversion === "E" ? "I" : "E"]);
  s += DICHOTOMY_WEIGHT * (dichotomies[j.intuition] - dichotomies[j.intuition === "N" ? "S" : "N"]);
  s += DICHOTOMY_WEIGHT * (dichotomies[j.logic] - dichotomies[j.logic === "T" ? "F" : "T"]);
  s += DICHOTOMY_WEIGHT * (dichotomies[j.rationality] - dichotomies[j.rationality === "j" ? "p" : "j"]);
  return s;
}

export function computePosterior(elements: ElementScores, dichotomies: DichotomyScores): Record<TimCode, number> {
  const scores = Object.fromEntries(
    TIM_CODES.map((t) => [t, scoreTim(elements, dichotomies, t)]),
  ) as Record<TimCode, number>;
  return softmax(scores);
}

function entropy(posterior: Record<TimCode, number>): number {
  return -TIM_CODES.reduce((acc, t) => {
    const p = posterior[t];
    if (p <= 0) return acc;
    return acc + p * Math.log(p);
  }, 0);
}

export function rankedTypes(posterior: Record<TimCode, number>): { type: TimCode; probability: number }[] {
  return TIM_CODES.map((type) => ({ type, probability: posterior[type] })).sort(
    (a, b) => b.probability - a.probability,
  );
}

export function confidenceOf(posterior: Record<TimCode, number>): { raw: number; display: number } {
  const ranked = rankedTypes(posterior);
  const h = entropy(posterior);
  const maxH = Math.log(TIM_CODES.length);
  const fromEntropy = 1 - h / maxH;
  const gap = ranked[0].probability - ranked[1].probability;
  const fromGap = Math.max(0, Math.min(1, gap / 0.35));
  const raw = 0.58 * fromEntropy + 0.42 * fromGap;
  return { raw, display: Math.min(CONFIDENCE_CAP, raw) };
}

function applyEvidence(
  state: EngineState,
  evidence: { elements?: Partial<ElementScores>; dichotomies?: Partial<DichotomyScores> },
): EngineState {
  const elementScores = { ...state.elementScores };
  const dichotomyScores = { ...state.dichotomyScores };
  if (evidence.elements) {
    for (const [k, v] of Object.entries(evidence.elements)) {
      const el = k as Element;
      elementScores[el] = (elementScores[el] ?? 0) + (v ?? 0);
    }
  }
  if (evidence.dichotomies) {
    for (const [k, v] of Object.entries(evidence.dichotomies)) {
      const d = k as DichotomyPole;
      dichotomyScores[d] = (dichotomyScores[d] ?? 0) + (v ?? 0);
    }
  }
  const posterior = computePosterior(elementScores, dichotomyScores);
  return { ...state, elementScores, dichotomyScores, posterior };
}

export function applyAnswer(state: EngineState, questionId: string, optionId: string): EngineState {
  const q = questionById(questionId);
  if (!q) throw new Error(`Unknown question ${questionId}`);
  if (state.askedIds.includes(questionId)) return state;
  const option = q.options.find((o) => o.id === optionId);
  if (!option) throw new Error(`Unknown option ${optionId}`);
  const next = applyEvidence(state, option.evidence);
  return { ...next, askedIds: [...state.askedIds, questionId] };
}

function expectedEntropyIfAsked(state: EngineState, question: Question): number {
  if (question.options.length === 0) return 1;
  const pEach = 1 / question.options.length;
  let h = 0;
  for (const option of question.options) {
    const hypothetical = applyEvidence(state, option.evidence);
    h += pEach * entropy(hypothetical.posterior);
  }
  return h;
}

export function pickNextQuestion(state: EngineState): string | null {
  const asked = new Set(state.askedIds);
  const coreLeft = QUESTIONS.filter((q) => q.kind !== "discriminator" && !asked.has(q.id));
  const ranked = rankedTypes(state.posterior);
  const { raw } = confidenceOf(state.posterior);
  const coreAsked = state.askedIds.filter((id) => questionById(id)?.kind !== "discriminator").length;

  if (coreLeft.length && coreAsked < CORE_TARGET) {
    return coreLeft[0].id;
  }

  if (state.askedIds.length >= MAX_QUESTIONS) return null;
  if (raw >= STOP_CONFIDENCE && state.askedIds.length >= CORE_TARGET + MIN_ADAPTIVE) return null;

  const top = ranked.slice(0, 4).map((r) => r.type);
  const pairSet = new Set<string>();
  for (let i = 0; i < top.length; i++) {
    for (let j = i + 1; j < top.length; j++) {
      pairSet.add([top[i], top[j]].sort().join(":"));
    }
  }

  const candidates = DISCRIMINATOR_QUESTIONS.filter((q) => {
    if (asked.has(q.id)) return false;
    if (!q.discriminates?.length) return true;
    return q.discriminates.some(([a, b]) => pairSet.has([a, b].sort().join(":")));
  });

  const pool = candidates.length ? candidates : DISCRIMINATOR_QUESTIONS.filter((q) => !asked.has(q.id));
  if (!pool.length) return null;

  const currentH = entropy(state.posterior);
  let best = pool[0];
  let bestGain = -Infinity;
  for (const q of pool) {
    const gain = currentH - expectedEntropyIfAsked(state, q);
    if (gain > bestGain) {
      bestGain = gain;
      best = q;
    }
  }
  return best.id;
}

const OPPOSITE_EGO: [Element, Element][] = [
  ["Ti", "Fe"],
  ["Te", "Fi"],
  ["Ne", "Si"],
  ["Ni", "Se"],
  ["Fe", "Ti"],
  ["Fi", "Te"],
  ["Si", "Ne"],
  ["Se", "Ni"],
];

export function findContradictions(elements: ElementScores): string[] {
  const notes: string[] = [];
  const rankedEl = ELEMENTS.map((e) => ({ e, v: elements[e] })).sort((a, b) => b.v - a.v);
  if (rankedEl[0].v > 0.8 && rankedEl[1].v > 0.8) {
    const pair = OPPOSITE_EGO.find(([a, b]) => a === rankedEl[0].e && b === rankedEl[1].e);
    if (pair) {
      notes.push(
        `High scores on both ${pair[0]} and ${pair[1]} pull toward different ego blocks. That often means mixed state, item noise, or a still-open type pair.`,
      );
    }
  }
  const n = elements.Ne + elements.Ni;
  const s = elements.Se + elements.Si;
  const t = elements.Te + elements.Ti;
  const f = elements.Fe + elements.Fi;
  if (Math.abs(n - s) < 0.35 && n + s > 1.5) {
    notes.push("Intuition and sensing came out close. The result may still sit between adjacent quadras.");
  }
  if (Math.abs(t - f) < 0.35 && t + f > 1.5) {
    notes.push("Logic and ethics came out close. Ego-block judging/feeling is not sharply resolved.");
  }
  return notes;
}

function evidenceFromAnswers(
  answers: { questionId: string; optionId: string }[],
  topType: TimCode,
): EvidenceItem[] {
  const items: EvidenceItem[] = [];
  for (const ans of answers) {
    const q = questionById(ans.questionId);
    const option = q?.options.find((o) => o.id === ans.optionId);
    if (!q || !option) continue;
    const before = emptyState();
    const only = applyAnswer(before, ans.questionId, ans.optionId);
    const lift = only.posterior[topType] - 1 / TIM_CODES.length;
    if (lift <= 0.002) continue;
    const els = Object.entries(option.evidence.elements ?? {})
      .filter(([, v]) => (v ?? 0) > 0)
      .map(([k]) => k);
    items.push({
      questionId: q.id,
      prompt: q.prompt,
      optionLabel: option.label,
      effect: els.length
        ? `Raised ${topType} via ${els.join(", ")}`
        : `Raised ${topType} via dichotomy tilt`,
    });
  }
  return items.sort((a, b) => b.effect.length - a.effect.length).slice(0, 5);
}

export function snapshotFromState(
  state: EngineState,
  answers: { questionId: string; optionId: string }[],
): AssessmentSnapshot {
  const ranked = rankedTypes(state.posterior);
  const { raw, display } = confidenceOf(state.posterior);
  let cumulative = 0;
  const alternatives: { type: TimCode; probability: number }[] = [];
  for (const row of ranked) {
    alternatives.push(row);
    cumulative += row.probability;
    if (alternatives.length >= 3 && cumulative >= 0.8) break;
    if (alternatives.length >= 5) break;
  }
  const nextQuestionId = pickNextQuestion(state);
  const shouldStop = nextQuestionId === null;
  return {
    topType: ranked[0].type,
    alternatives,
    confidence: raw,
    displayConfidence: display,
    elementScores: state.elementScores,
    dichotomyScores: state.dichotomyScores,
    posterior: state.posterior,
    evidence: evidenceFromAnswers(answers, ranked[0].type),
    contradictions: findContradictions(state.elementScores),
    shouldStop,
    nextQuestionId,
  };
}

export function publicQuestion(question: Question) {
  return {
    id: question.id,
    kind: question.kind,
    prompt: question.prompt,
    options: question.options.map((o) => ({ id: o.id, label: o.label })),
  };
}

export { CONFIDENCE_CAP, STOP_CONFIDENCE };
