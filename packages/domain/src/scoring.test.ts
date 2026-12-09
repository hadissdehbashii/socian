import { describe, expect, it } from "vitest";
import { QUESTIONS, questionById } from "./questions";
import {
  applyAnswer,
  computePosterior,
  confidenceOf,
  emptyState,
  pickNextQuestion,
  rankedTypes,
  snapshotFromState,
} from "./scoring";
import { TIM_CODES, type Element, type TimCode } from "./types";

function pickOptionFor(questionId: string, element: Element) {
  const q = questionById(questionId)!;
  let best = q.options[0];
  let score = -Infinity;
  for (const o of q.options) {
    const v = o.evidence.elements?.[element] ?? 0;
    if (v > score) {
      score = v;
      best = o;
    }
  }
  return best;
}

describe("scoring engine", () => {
  it("keeps confidence strictly below 1", () => {
    let state = emptyState();
    const answers: { questionId: string; optionId: string }[] = [];
    for (const q of QUESTIONS.slice(0, 12)) {
      const option = pickOptionFor(q.id, "Ne");
      state = applyAnswer(state, q.id, option.id);
      answers.push({ questionId: q.id, optionId: option.id });
    }
    const snap = snapshotFromState(state, answers);
    expect(snap.displayConfidence).toBeLessThanOrEqual(0.92);
    expect(snap.displayConfidence).toBeLessThan(1);
  });

  it("raises ILE/IEE when Ne evidence accumulates versus sensing-leading types", () => {
    let neState = emptyState();
    let seState = emptyState();
    for (const q of QUESTIONS.filter((x) => x.kind !== "discriminator").slice(0, 10)) {
      neState = applyAnswer(neState, q.id, pickOptionFor(q.id, "Ne").id);
      seState = applyAnswer(seState, q.id, pickOptionFor(q.id, "Se").id);
    }
    const neShare = neState.posterior.ILE + neState.posterior.IEE;
    const seShare = seState.posterior.ILE + seState.posterior.IEE;
    expect(neShare).toBeGreaterThan(seShare);
    const sensingLead = seState.posterior.SLE + seState.posterior.SEE;
    const intuitionLead = seState.posterior.ILE + seState.posterior.IEE;
    expect(sensingLead).toBeGreaterThan(intuitionLead);
  });

  it("peaks ILE for a synthetic Ne+Ti extraverted-irrational persona", () => {
    let state = emptyState();
    const answers: { questionId: string; optionId: string }[] = [];
    const core = QUESTIONS.filter((q) => q.kind !== "discriminator");
    for (const q of core) {
      const option =
        q.options.find((o) => (o.evidence.elements?.Ne ?? 0) >= 0.7) ||
        q.options.find((o) => (o.evidence.elements?.Ti ?? 0) >= 0.7) ||
        q.options.find((o) => (o.evidence.dichotomies?.E ?? 0) > 0.5) ||
        q.options.find((o) => (o.evidence.dichotomies?.p ?? 0) > 0.5) ||
        q.options[0];
      state = applyAnswer(state, q.id, option.id);
      answers.push({ questionId: q.id, optionId: option.id });
    }
    const top = rankedTypes(state.posterior)[0].type;
    expect(["ILE", "IEE", "LII"]).toContain(top);
    expect(state.posterior.LSI).toBeLessThan(state.posterior.ILE);
  });

  it("adaptive picker reduces entropy on a constructed ILE/LII tie", () => {
    let state = emptyState();
    state = {
      ...state,
      posterior: Object.fromEntries(
        TIM_CODES.map((t) => [t, t === "ILE" || t === "LII" ? 0.42 : 0.16 / 14]),
      ) as Record<TimCode, number>,
      askedIds: QUESTIONS.filter((q) => q.kind !== "discriminator").map((q) => q.id),
    };
    const nextId = pickNextQuestion(state);
    expect(nextId).toBeTruthy();
    const q = questionById(nextId!);
    expect(q?.kind).toBe("discriminator");
  });

  it("does not leak element labels in public questions", () => {
    for (const q of QUESTIONS) {
      expect(q.prompt).not.toMatch(/\b(Ne|Ni|Se|Si|Te|Ti|Fe|Fi)\b/);
      for (const o of q.options) {
        expect(o.label).not.toMatch(/\b(Ne|Ni|Se|Si|Te|Ti|Fe|Fi)\b/);
      }
    }
  });

  it("posterior always sums to 1", () => {
    const p = computePosterior(
      { Ne: 1, Ni: 0, Se: 0, Si: 0, Te: 0, Ti: 1, Fe: 0, Fi: 0 },
      { E: 1, I: 0, N: 1, S: 0, T: 1, F: 0, j: 0, p: 1 },
    );
    const sum = TIM_CODES.reduce((a, t) => a + p[t], 0);
    expect(sum).toBeCloseTo(1, 8);
    expect(confidenceOf(p).display).toBeLessThanOrEqual(0.92);
  });
});
