import { describe, expect, it } from "vitest";
import { resolveJwtSecret, resolveJwtSecrets } from "./jwt-secrets";

describe("JWT secrets", () => {
  it("never uses DATABASE_URL as a signing key", () => {
    const db = "postgresql://socion:socion_dev@127.0.0.1:5432/socion";
    const secret = resolveJwtSecret("JWT_ACCESS_SECRET", {
      NODE_ENV: "production",
      DATABASE_URL: db,
      JWT_ACCESS_SECRET: db,
    });
    expect(secret).not.toBe(db);
    expect(secret.length).toBeGreaterThanOrEqual(32);
  });

  it("rejects production placeholders and issues a fresh secret", () => {
    const secret = resolveJwtSecret("JWT_ACCESS_SECRET", {
      NODE_ENV: "production",
      JWT_ACCESS_SECRET: "change-me-access-secret-32chars-min",
    });
    expect(secret).not.toBe("change-me-access-secret-32chars-min");
    expect(secret.length).toBeGreaterThanOrEqual(32);
  });

  it("keeps a dedicated production secret", () => {
    const secret = resolveJwtSecret("JWT_ACCESS_SECRET", {
      NODE_ENV: "production",
      JWT_ACCESS_SECRET: "a-dedicated-production-secret-value-32",
    });
    expect(secret).toBe("a-dedicated-production-secret-value-32");
  });

  it("makes access and refresh secrets different when they match", () => {
    const shared = "same-secret-for-both-tokens-32chars!!";
    const { access, refresh } = resolveJwtSecrets({
      NODE_ENV: "production",
      JWT_ACCESS_SECRET: shared,
      JWT_REFRESH_SECRET: shared,
    });
    expect(access).toBe(shared);
    expect(refresh).not.toBe(access);
  });
});
