import { describe, expect, it } from "vitest";
import { fieldVisible } from "./privacy";

describe("fieldVisible", () => {
  it("shows private and connections fields only to the owner", () => {
    expect(fieldVisible("bio", "private", { isOwner: true, isConnection: false })).toBe("bio");
    expect(fieldVisible("bio", "private", { isOwner: false, isConnection: true })).toBeNull();
    expect(fieldVisible("bio", "connections", { isOwner: false, isConnection: false })).toBeNull();
  });

  it("shows connections fields to a connected viewer, not a stranger", () => {
    expect(fieldVisible("ILE", "connections", { isOwner: false, isConnection: true })).toBe("ILE");
    expect(fieldVisible("ILE", "public", { isOwner: false, isConnection: false })).toBe("ILE");
  });
});
