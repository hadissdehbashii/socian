import { describe, expect, it } from "vitest";
import { oauthConfigured, pickGithubVerifiedEmail, safeNext, suggestUsername } from "./oauth";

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

  it("accepts only GitHub emails marked verified", () => {
    expect(pickGithubVerifiedEmail(null)).toBeNull();
    expect(pickGithubVerifiedEmail([{ email: "a@x.com", primary: true, verified: false }])).toBeNull();
    expect(
      pickGithubVerifiedEmail([
        { email: "old@x.com", primary: true, verified: false },
        { email: "ok@x.com", primary: false, verified: true },
      ]),
    ).toBe("ok@x.com");
    expect(
      pickGithubVerifiedEmail([
        { email: "ok@x.com", primary: true, verified: true },
        { email: "other@x.com", primary: false, verified: true },
      ]),
    ).toBe("ok@x.com");
  });
});
