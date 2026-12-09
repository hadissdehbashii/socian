import { describe, expect, it } from "vitest";
import { ELEMENT_INFO, QUADRA_INFO, TIMS, TIM_LIST } from "./catalog";
import { ELEMENTS, MODEL_A_POSITIONS, TIM_CODES } from "./types";
import { assertRelationMatrix, dualOf, relationOf } from "./relations";

describe("Model A catalog", () => {
  it("covers all 16 types with 8 unique elements", () => {
    expect(TIM_LIST).toHaveLength(16);
    for (const code of TIM_CODES) {
      const tim = TIMS[code];
      expect(tim.modelA).toHaveLength(8);
      expect(new Set(tim.modelA).size).toBe(8);
      expect(tim.modelA[0]).toBe(tim.leading);
      expect(tim.modelA[1]).toBe(tim.creative);
    }
  });

  it("places every IM element in some leading function", () => {
    const leadings = new Set(TIM_LIST.map((t) => t.leading));
    expect([...leadings].sort()).toEqual([...ELEMENTS].sort());
  });

  it("has four types per quadra matching valued elements", () => {
    for (const [key, info] of Object.entries(QUADRA_INFO)) {
      expect(info.types).toHaveLength(4);
      for (const code of info.types) {
        const egoAndSuperId = [
          TIMS[code].modelA[0],
          TIMS[code].modelA[1],
          TIMS[code].modelA[4],
          TIMS[code].modelA[5],
        ];
        expect(new Set(egoAndSuperId)).toEqual(new Set(info.elements));
        expect(TIMS[code].quadra).toBe(key);
      }
    }
  });

  it("defines all eight elements and eight positions", () => {
    expect(Object.keys(ELEMENT_INFO)).toHaveLength(8);
    expect(MODEL_A_POSITIONS).toHaveLength(8);
  });
});

describe("intertype relations", () => {
  it("is a complete symmetric duality/conflict table that matches Model A 1↔5", () => {
    expect(() => assertRelationMatrix()).not.toThrow();
  });

  it("gives ILE dual SEI and conflict ESI", () => {
    expect(dualOf("ILE")).toBe("SEI");
    expect(relationOf("ILE", "ESI").kind).toBe("conflict");
    expect(relationOf("LII", "ESE").kind).toBe("duality");
    expect(relationOf("LIE", "ESI").kind).toBe("duality");
  });
});
