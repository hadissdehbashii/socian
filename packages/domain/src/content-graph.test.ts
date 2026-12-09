import { describe, expect, it } from "vitest";
import { ELEMENT_INFO, QUADRA_INFO, TIMS } from "./catalog";
import { RELATION_COPY } from "./relations";
import { ELEMENTS, QUADRAS, RELATION_KINDS, TIM_CODES } from "./types";

describe("hub content graph", () => {
  it("has a dossier, western code, and dual for every TIM", () => {
    for (const code of TIM_CODES) {
      expect(TIMS[code].summary.length).toBeGreaterThan(40);
      expect(TIMS[code].western).toMatch(/^[EI][NS][TF][jp]$/);
      expect(QUADRA_INFO[TIMS[code].quadra].types).toContain(code);
    }
  });

  it("has copy for every element, quadra, and relation kind", () => {
    for (const el of ELEMENTS) {
      expect(ELEMENT_INFO[el].gist.length).toBeGreaterThan(20);
    }
    for (const q of QUADRAS) {
      expect(QUADRA_INFO[q].types).toHaveLength(4);
    }
    for (const kind of RELATION_KINDS) {
      expect(RELATION_COPY[kind].name.length).toBeGreaterThan(3);
    }
  });
});
