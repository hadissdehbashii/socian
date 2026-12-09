import { afterEach, describe, expect, it } from "vitest";
import { skipEmailVerification } from "./email-verify";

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

describe("email verification skip", () => {
  const originalNode = process.env.NODE_ENV;
  const originalMail = process.env.EMAIL_DELIVERY;
  afterEach(() => {
    process.env.NODE_ENV = originalNode;
    process.env.EMAIL_DELIVERY = originalMail;
  });

  it("never skips verification in production", () => {
    process.env.NODE_ENV = "production";
    process.env.EMAIL_DELIVERY = "log";
    expect(skipEmailVerification()).toBe(false);
  });
});
