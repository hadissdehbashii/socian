import { describe, expect, it } from "vitest";

function yearsAgo(date: Date, now = new Date()) {
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  const m = now.getUTCMonth() - date.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < date.getUTCDate())) age -= 1;
  return age;
}

describe("age gate", () => {
  it("rejects 17 year olds and accepts 18", () => {
    const now = new Date("2026-06-15T00:00:00Z");
    expect(yearsAgo(new Date("2008-06-16T00:00:00Z"), now)).toBe(17);
    expect(yearsAgo(new Date("2008-06-15T00:00:00Z"), now)).toBe(18);
  });
});
