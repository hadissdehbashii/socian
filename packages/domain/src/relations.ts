import { TIMS } from "./catalog";
import type { RelationKind, TimCode } from "./types";

/** Column/row order used by the classical ITR table. */
const TABLE_ORDER: TimCode[] = [
  "ILE",
  "SEI",
  "ESE",
  "LII",
  "EIE",
  "LSI",
  "SLE",
  "IEI",
  "SEE",
  "ILI",
  "LIE",
  "ESI",
  "LSE",
  "EII",
  "IEE",
  "SLI",
];

type Cell =
  | "identity"
  | "duality"
  | "activation"
  | "mirror"
  | "kindred"
  | "semiduality"
  | "business"
  | "mirage"
  | "superego"
  | "extinguishment"
  | "quasiidentity"
  | "conflict"
  | "benefactor"
  | "beneficiary"
  | "supervisor"
  | "supervisee";

const MATRIX: Cell[][] = [
  ["identity","duality","activation","mirror","benefactor","supervisor","business","mirage","superego","extinguishment","quasiidentity","conflict","beneficiary","supervisee","kindred","semiduality"],
  ["duality","identity","mirror","activation","supervisor","benefactor","mirage","business","extinguishment","superego","conflict","quasiidentity","supervisee","beneficiary","semiduality","kindred"],
  ["activation","mirror","identity","duality","kindred","semiduality","beneficiary","supervisee","quasiidentity","conflict","superego","extinguishment","business","mirage","benefactor","supervisor"],
  ["mirror","activation","duality","identity","semiduality","kindred","supervisee","beneficiary","conflict","quasiidentity","extinguishment","superego","mirage","business","supervisor","benefactor"],
  ["beneficiary","supervisee","kindred","semiduality","identity","duality","activation","mirror","benefactor","supervisor","business","mirage","superego","extinguishment","quasiidentity","conflict"],
  ["supervisee","beneficiary","semiduality","kindred","duality","identity","mirror","activation","supervisor","benefactor","mirage","business","extinguishment","superego","conflict","quasiidentity"],
  ["business","mirage","benefactor","supervisor","activation","mirror","identity","duality","kindred","semiduality","beneficiary","supervisee","quasiidentity","conflict","superego","extinguishment"],
  ["mirage","business","supervisor","benefactor","mirror","activation","duality","identity","semiduality","kindred","supervisee","beneficiary","conflict","quasiidentity","extinguishment","superego"],
  ["superego","extinguishment","quasiidentity","conflict","beneficiary","supervisee","kindred","semiduality","identity","duality","activation","mirror","benefactor","supervisor","business","mirage"],
  ["extinguishment","superego","conflict","quasiidentity","supervisee","beneficiary","semiduality","kindred","duality","identity","mirror","activation","supervisor","benefactor","mirage","business"],
  ["quasiidentity","conflict","superego","extinguishment","business","mirage","benefactor","supervisor","activation","mirror","identity","duality","kindred","semiduality","beneficiary","supervisee"],
  ["conflict","quasiidentity","extinguishment","superego","mirage","business","supervisor","benefactor","mirror","activation","duality","identity","semiduality","kindred","supervisee","beneficiary"],
  ["benefactor","supervisor","business","mirage","superego","extinguishment","quasiidentity","conflict","beneficiary","supervisee","kindred","semiduality","identity","duality","activation","mirror"],
  ["supervisor","benefactor","mirage","business","extinguishment","superego","conflict","quasiidentity","supervisee","beneficiary","semiduality","kindred","duality","identity","mirror","activation"],
  ["kindred","semiduality","beneficiary","supervisee","quasiidentity","conflict","superego","extinguishment","business","mirage","benefactor","supervisor","activation","mirror","identity","duality"],
  ["semiduality","kindred","supervisee","beneficiary","conflict","quasiidentity","extinguishment","superego","mirage","business","supervisor","benefactor","mirror","activation","duality","identity"],
];

export type RelationInfo = {
  kind: RelationKind;
  name: string;
  symmetric: boolean;
  summary: string;
  ease: string;
  friction: string;
  modelA: string;
};

export const RELATION_COPY: Record<RelationKind, Omit<RelationInfo, "kind">> = {
  identity: {
    name: "Identity",
    symmetric: true,
    summary: "The same Model A. Easy mutual understanding, limited novelty.",
    ease: "You speak overlapping languages of information.",
    friction: "Competition or boredom can appear because neither supplies the missing Super-Id.",
    modelA: "All eight positions match.",
  },
  duality: {
    name: "Duality",
    symmetric: true,
    summary: "Each leading function is the other's suggestive function. Classical theory treats this as the most complementary information exchange.",
    ease: "Help often arrives in the channel you value but do not produce well.",
    friction: "Comfort is not automatic in real life; it describes information fit, not a relationship guarantee.",
    modelA: "Your 1 meets their 5; your 2 meets their 6.",
  },
  activation: {
    name: "Activation",
    symmetric: true,
    summary: "Same quadra, opposite rationality. Energizing in bursts.",
    ease: "Shared valued elements; easy to start something together.",
    friction: "Prolonged contact can overstimulate because the mobilizing/suggestive mapping is inverted relative to duality.",
    modelA: "Your 1 meets their 6; your 2 meets their 5.",
  },
  mirror: {
    name: "Mirror",
    symmetric: true,
    summary: "Ego elements swapped. Same values, different implementation.",
    ease: "You recognize the subject matter immediately.",
    friction: "Each thinks the other puts the emphasis in the wrong place (leading vs creative).",
    modelA: "Your 1 is their 2, and vice versa.",
  },
  kindred: {
    name: "Kindred",
    symmetric: true,
    summary: "Same leading extraversion/introversion flavor of the base function's family, adjacent types.",
    ease: "Similar first moves; easy to start a conversation.",
    friction: "Creative functions diverge, so solutions feel almost-right and then slip.",
    modelA: "Leading elements are kindred; creative channels differ.",
  },
  semiduality: {
    name: "Semi-duality",
    symmetric: true,
    summary: "Partial dual-seeking. Something important is fed, something important is not.",
    ease: "A taste of duality in one ego element.",
    friction: "The missing half of the dual pair can make the relation feel unfinished.",
    modelA: "One ego element maps to Super-Id; the other does not complete the dual block.",
  },
  business: {
    name: "Business",
    symmetric: true,
    summary: "Cooperation around tasks more readily than around inner life.",
    ease: "Workable, matter-of-fact interaction.",
    friction: "Limited feeding of valued weak functions; can stay politely distant.",
    modelA: "Look-alike mapping of judging/perceiving work functions.",
  },
  mirage: {
    name: "Mirage",
    symmetric: true,
    summary: "A pleasant, slightly unfocused interaction. Easy to idealize.",
    ease: "Low immediate conflict; a sense of ease.",
    friction: "The illusion fades when concrete dual-seeking needs stay unmet.",
    modelA: "Illusionary mapping of valued elements that does not stabilize as duality.",
  },
  superego: {
    name: "Super-ego",
    symmetric: true,
    summary: "Each leading function is the other's role function. Respect with deep value mismatch.",
    ease: "You may admire the other's social competence in your role area.",
    friction: "What they produce as ego, you experience as Super-Ego pressure.",
    modelA: "Your 1 corresponds to their 3 (Role).",
  },
  extinguishment: {
    name: "Extinguishment",
    symmetric: true,
    summary: "Contrary relation. Similar talent, opposite values — they put out each other's spark.",
    ease: "You can often do the same kinds of tasks.",
    friction: "Valued/unvalued reversal makes encouragement feel like correction.",
    modelA: "Strong functions overlap in content but not in valuation.",
  },
  quasiidentity: {
    name: "Quasi-identity",
    symmetric: true,
    summary: "Similar surface, different engine. Easy to confuse from outside.",
    ease: "Observers may think you are the same type.",
    friction: "Talking past each other: same topics, opposite information elements in ego.",
    modelA: "Dichotomies match except rationality (j/p).",
  },
  conflict: {
    name: "Conflict",
    symmetric: true,
    summary: "Each leading function is the other's vulnerable function. Highest structural risk of hitting PoLR.",
    ease: "Rare; usually a sharp curiosity or total avoidance.",
    friction: "Unintentional strikes on the point of least resistance; opposing quadra values.",
    modelA: "Your 1 meets their 4 (Vulnerable / PoLR).",
  },
  benefactor: {
    name: "Benefit (you as benefactor)",
    symmetric: false,
    summary: "Asymmetric. You request; they tend to answer. Classical theory says the benefactor sets the social order.",
    ease: "They may find your leading information oddly motivating.",
    friction: "Unequal investment; the beneficiary can feel managed.",
    modelA: "Asymmetric Super-Id / Ego mapping. You are the requesting (benefactor) side.",
  },
  beneficiary: {
    name: "Benefit (you as beneficiary)",
    symmetric: false,
    summary: "Asymmetric. Their requests land in a channel that pulls you.",
    ease: "Their leading information can feel like a task you should fulfill.",
    friction: "You may over-give and later resent the imbalance.",
    modelA: "Asymmetric mapping; you are on the receiving/fulfilling side of Benefit.",
  },
  supervisor: {
    name: "Supervision (you as supervisor)",
    symmetric: false,
    summary: "Asymmetric. Your leading function presses their vulnerable function.",
    ease: "You may feel you see their mistakes clearly.",
    friction: "They can experience you as harsh or inescapable even when you are casual.",
    modelA: "Your 1 maps onto their 4.",
  },
  supervisee: {
    name: "Supervision (you as supervisee)",
    symmetric: false,
    summary: "Asymmetric. Their leading function presses your PoLR.",
    ease: "Little — this is one of the more uncomfortable classical relations.",
    friction: "You may feel unreasonably criticized in an area you cannot fluently defend.",
    modelA: "Their 1 maps onto your 4.",
  },
};

export function relationOf(from: TimCode, to: TimCode): RelationInfo {
  const i = TABLE_ORDER.indexOf(from);
  const j = TABLE_ORDER.indexOf(to);
  const kind = MATRIX[i][j] as RelationKind;
  const copy = RELATION_COPY[kind];
  return { kind, ...copy };
}

export function typesByRelation(from: TimCode, kind: RelationKind): TimCode[] {
  return TABLE_ORDER.filter((to) => relationOf(from, to).kind === kind);
}

export function dualOf(code: TimCode): TimCode {
  return typesByRelation(code, "duality")[0];
}

export function conflictOf(code: TimCode): TimCode {
  return typesByRelation(code, "conflict")[0];
}

export function mirrorOf(code: TimCode): TimCode {
  return typesByRelation(code, "mirror")[0];
}

export function activityOf(code: TimCode): TimCode {
  return typesByRelation(code, "activation")[0];
}

export function assertRelationMatrix(): void {
  if (MATRIX.length !== 16 || MATRIX.some((row) => row.length !== 16)) {
    throw new Error("ITR matrix must be 16x16");
  }
  for (const a of TABLE_ORDER) {
    const ident = relationOf(a, a);
    if (ident.kind !== "identity") throw new Error(`${a} identity broken`);
    const dual = dualOf(a);
    if (relationOf(dual, a).kind !== "duality") throw new Error(`${a} dual not symmetric`);
    const conf = conflictOf(a);
    if (relationOf(conf, a).kind !== "conflict") throw new Error(`${a} conflict not symmetric`);
    const aModel = TIMS[a].modelA;
    const dModel = TIMS[dual].modelA;
    if (aModel[0] !== dModel[4] || aModel[1] !== dModel[5]) {
      throw new Error(`${a} dual does not map 1→5 and 2→6`);
    }
  }
}

export { TABLE_ORDER };
