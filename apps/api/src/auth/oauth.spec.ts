import { describe, expect, it } from "vitest";
import { oauthConfigured, safeNext, suggestUsername } from "./oauth";

describe("oauth helpers", () => {
  it("rejects open redirects", () => {
    expect(safeNext("https://evil.example")).toBe("/me");
    expect(safeNext("//evil.example")).toBe("/me");
    expect(safeNext("/assessment")).toBe("/assessment");
  });

  it("requires both client id and secret", () => {
    expect(oauthConfigured("google")).toBe(false);
    expect(oauthConfigured("github")).toBe(false);
  });

  it("builds a username from a name", () => {
    expect(suggestUsername("a@b.com", "Marek Voss")).toBe("marekvoss");
  });
});
